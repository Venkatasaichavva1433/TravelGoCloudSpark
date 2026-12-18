import { AsyncLocalStorage } from 'node:async_hooks'
import session from 'express-session'
import { DynamoDBClient, DescribeTableCommand } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, DeleteCommand, GetCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns'
import { STSClient, AssumeRoleWithWebIdentityCommand } from '@aws-sdk/client-sts'

const oidcTokenStorage = new AsyncLocalStorage()

export function runWithOidcToken(token, fn) {
  const normalized = Array.isArray(token) ? token[0] : token
  return oidcTokenStorage.run(normalized || '', fn)
}

function roleArnFromEnvironment() {
  if (process.env.AWS_ROLE_ARN) return process.env.AWS_ROLE_ARN
  const topicArn = process.env.AWS_SNS_TOPIC_ARN
  const match = topicArn?.match(/^arn:aws:sns:[^:]+:([^:]+):/)
  return match ? `arn:aws:iam::${match[1]}:role/TravelGo-EC2-Role` : null
}

function createCredentials(region) {
  const roleArn = process.env.AWS_ROLE_ARN || (process.env.VERCEL ? roleArnFromEnvironment() : null)
  const useOidc = Boolean(roleArn && (process.env.VERCEL || process.env.VERCEL_OIDC_TOKEN))
  if (!useOidc) return undefined

  let cachedCredentials = null
  let cachedToken = null
  let inFlight = null

  return async () => {
    const activeRoleArn = process.env.AWS_ROLE_ARN || roleArnFromEnvironment()
    const activeToken = oidcTokenStorage.getStore() || process.env.VERCEL_OIDC_TOKEN
    if (!activeRoleArn || !activeToken) {
      throw new Error('VERCEL_OIDC_TOKEN or AWS_ROLE_ARN is not configured on this request.')
    }

    const expiresAt = cachedCredentials?.expiration ? new Date(cachedCredentials.expiration).getTime() : 0
    if (cachedCredentials && cachedToken === activeToken && expiresAt - Date.now() > 60_000) {
      return cachedCredentials
    }

    inFlight ||= (async () => {
      try {
        const sts = new STSClient({ region })
        const result = await sts.send(new AssumeRoleWithWebIdentityCommand({
          RoleArn: activeRoleArn,
          RoleSessionName: 'travelgo-vercel',
          WebIdentityToken: activeToken,
          DurationSeconds: 900,
        }))
        if (!result.Credentials?.AccessKeyId || !result.Credentials?.SecretAccessKey || !result.Credentials?.SessionToken) {
          throw new Error('AWS did not return Vercel web-identity credentials.')
        }
        cachedCredentials = {
          accessKeyId: result.Credentials.AccessKeyId,
          secretAccessKey: result.Credentials.SecretAccessKey,
          sessionToken: result.Credentials.SessionToken,
          expiration: result.Credentials.Expiration,
        }
        cachedToken = activeToken
        return cachedCredentials
      } finally {
        inFlight = null
      }
    })()

    return inFlight
  }
}

export function createAwsStore() {
  const tableName = process.env.AWS_DYNAMODB_TABLE
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION
  const topicArn = process.env.AWS_SNS_TOPIC_ARN

  if (!tableName || !region) return null

  const credentials = createCredentials(region)
  const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({ region, credentials }))
  const sns = new SNSClient({ region, credentials })
  const lowLevelDynamo = new DynamoDBClient({ region, credentials })

  async function putItem(item) {
    try {
      await dynamo.send(new PutCommand({
        TableName: tableName,
        Item: item,
        ConditionExpression: 'attribute_not_exists(#id)',
        ExpressionAttributeNames: { '#id': 'id' },
      }))
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        await dynamo.send(new PutCommand({
          TableName: tableName,
          Item: item,
        }))
        return
      }
      throw error
    }
  }

  async function scanByPrefix(prefix) {
    const items = []
    let exclusiveStartKey
    do {
      const result = await dynamo.send(new ScanCommand({
        TableName: tableName,
        FilterExpression: 'begins_with(#id, :prefix)',
        ExpressionAttributeNames: { '#id': 'id' },
        ExpressionAttributeValues: { ':prefix': prefix },
        ExclusiveStartKey: exclusiveStartKey,
      }))
      if (result.Items?.length) items.push(...result.Items)
      exclusiveStartKey = result.LastEvaluatedKey
    } while (exclusiveStartKey)
    return items
  }

  async function publishBookingNotification(booking) {
    if (!topicArn) return
    await sns.send(new PublishCommand({
      TopicArn: topicArn,
      Subject: `TravelGo Booking Confirmed (${booking.id})`,
      Message: [
        'TravelGo Booking Confirmation',
        `Booking ID: ${booking.id}`,
        `Type: ${booking.kind}`,
        `Item: ${booking.name}`,
        `Location: ${booking.location || 'N/A'}`,
        `Date: ${booking.date || 'Not selected'}`,
        `Travellers: ${booking.travellers}`,
        `Total Amount: INR ${booking.totalAmount}`,
        `Status: ${booking.status}`,
      ].join('\n'),
    }))
  }

  const store = {
    async health() {
      try {
        await lowLevelDynamo.send(new DescribeTableCommand({ TableName: tableName }))
        return { dynamodb: 'ok', sns: topicArn ? 'configured' : 'not-configured' }
      } catch (error) {
        return { dynamodb: 'error', sns: topicArn ? 'configured' : 'not-configured', error: error.message }
      }
    },

    async putUser(user) {
      const now = new Date().toISOString()
      await dynamo.send(new UpdateCommand({
        TableName: tableName,
        Key: { id: `USER#${user.id}` },
        UpdateExpression: 'SET #entityType = :entityType, #userId = :userId, #name = :name, #contact = :contact, #email = :email, #role = :role, #updatedAt = :now, #createdAt = if_not_exists(#createdAt, :now)',
        ExpressionAttributeNames: {
          '#entityType': 'entityType',
          '#userId': 'userId',
          '#name': 'name',
          '#contact': 'contact',
          '#email': 'email',
          '#role': 'role',
          '#createdAt': 'createdAt',
          '#updatedAt': 'updatedAt',
        },
        ExpressionAttributeValues: {
          ':entityType': 'USER',
          ':userId': user.id,
          ':name': user.name,
          ':contact': user.contact,
          ':email': user.email || '',
          ':role': user.role,
          ':now': now,
        },
      }))
    },

    async updateLogin(userOrId) {
      const user = typeof userOrId === 'string' ? { id: userOrId } : userOrId
      const names = {
        '#entityType': 'entityType',
        '#userId': 'userId',
        '#lastLoginAt': 'lastLoginAt',
        '#updatedAt': 'updatedAt',
      }
      const values = {
        ':entityType': 'USER',
        ':userId': user.id,
        ':now': new Date().toISOString(),
      }
      const sets = ['#entityType = :entityType', '#userId = :userId', '#lastLoginAt = :now', '#updatedAt = :now']

      if (user.name) {
        names['#name'] = 'name'
        values[':name'] = user.name
        sets.push('#name = if_not_exists(#name, :name)')
      }
      if (user.contact) {
        names['#contact'] = 'contact'
        values[':contact'] = user.contact
        sets.push('#contact = if_not_exists(#contact, :contact)')
      }
      if (user.email !== undefined) {
        names['#email'] = 'email'
        values[':email'] = user.email || ''
        sets.push('#email = if_not_exists(#email, :email)')
      }
      if (user.role) {
        names['#role'] = 'role'
        values[':role'] = user.role
        sets.push('#role = if_not_exists(#role, :role)')
      }

      await dynamo.send(new UpdateCommand({
        TableName: tableName,
        Key: { id: `USER#${user.id}` },
        UpdateExpression: `SET ${sets.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
      }))
    },

    async putPreferences(userId, favorites, checklist) {
      await putItem({
        id: `PREFERENCES#${userId}`,
        entityType: 'PREFERENCES',
        userId,
        favorites,
        checklist,
        updatedAt: new Date().toISOString(),
      })
    },

    async notifyBooking(booking) {
      await publishBookingNotification(booking)
    },

    async putBooking(userId, booking) {
      await putItem({
        id: `BOOKING#${booking.id}`,
        entityType: 'BOOKING',
        userId,
        booking,
        status: booking.status,
        kind: booking.kind,
        createdAt: new Date().toISOString(),
      })
      await publishBookingNotification(booking)
    },

    async putInventory(item) {
      await putItem({
        id: `INVENTORY#${item.id}`,
        entityType: 'INVENTORY',
        inventory: item,
        inventoryType: item.type,
        updatedAt: new Date().toISOString(),
      })
    },

    async deleteInventory(id) {
      await dynamo.send(new DeleteCommand({
        TableName: tableName,
        Key: { id: `INVENTORY#${id}` },
      }))
    },

    async putDestination(destination) {
      await putItem({
        id: `DESTINATION#${destination.id || destination.name}`,
        entityType: 'DESTINATION',
        destination,
        updatedAt: new Date().toISOString(),
      })
    },

    async deleteDestination(id) {
      await dynamo.send(new DeleteCommand({
        TableName: tableName,
        Key: { id: `DESTINATION#${id}` },
      }))
    },

    async listDestinations() {
      const items = await scanByPrefix('DESTINATION#').catch(() => [])
      return items.map(row => row.destination).filter(Boolean)
    },

    createPool() {
      return {
        isDynamoPool: true,
        async query(text, values = []) {
          const sql = String(text).replace(/\s+/g, ' ').trim()

          if (sql === 'SELECT 1') return { rows: [{ column: 1 }], rowCount: 1 }

          if (sql.startsWith('INSERT INTO users')) {
            const [id, name, contact, email, passwordHash] = values
            const now = new Date().toISOString()
            try {
              await dynamo.send(new PutCommand({
                TableName: tableName,
                Item: {
                  id: `CONTACT#${contact}`,
                  entityType: 'CONTACT_INDEX',
                  userId: id,
                  contact,
                  createdAt: now,
                },
                ConditionExpression: 'attribute_not_exists(#id)',
                ExpressionAttributeNames: { '#id': 'id' },
              }))
            } catch (error) {
              if (error.name === 'ConditionalCheckFailedException') {
                const duplicateError = new Error('An account with that email or phone number already exists.')
                duplicateError.code = '23505'
                throw duplicateError
              }
              throw error
            }
            await putItem({
              id: `USER#${id}`,
              entityType: 'USER',
              userId: id,
              name,
              contact,
              email: email || '',
              passwordHash,
              role: 'traveller',
              createdAt: now,
              updatedAt: now,
            })
            return { rows: [{ id, name, contact, email: email || '', role: 'traveller' }], rowCount: 1 }
          }

          if (sql.includes('FROM users WHERE contact = $1')) {
            const contact = values[0]
            const contactRes = await dynamo.send(new GetCommand({
              TableName: tableName,
              Key: { id: `CONTACT#${contact}` },
            }))
            let userRow = null
            if (contactRes.Item?.userId) {
              const userRes = await dynamo.send(new GetCommand({
                TableName: tableName,
                Key: { id: `USER#${contactRes.Item.userId}` },
              }))
              userRow = userRes.Item || null
            }
            if (!userRow?.passwordHash) return { rows: [], rowCount: 0 }
            return {
              rows: [{
                id: userRow.userId,
                name: userRow.name,
                contact: userRow.contact,
                email: userRow.email || '',
                password_hash: userRow.passwordHash,
                role: userRow.role || 'traveller',
              }],
              rowCount: 1,
            }
          }

          if (sql.startsWith('SELECT payload FROM bookings')) {
            const userId = values[0]
            const rows = (await scanByPrefix('BOOKING#'))
              .filter(item => item.userId === userId && item.booking)
              .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
              .map(item => ({ payload: item.booking }))
            return { rows, rowCount: rows.length }
          }

          if (sql.startsWith('INSERT INTO bookings')) {
            const [, userId, payloadText] = values
            const payload = typeof payloadText === 'string' ? JSON.parse(payloadText) : payloadText
            await putItem({
              id: `BOOKING#${payload.id}`,
              entityType: 'BOOKING',
              userId,
              booking: payload,
              status: payload.status,
              kind: payload.kind,
              createdAt: new Date().toISOString(),
            })
            return { rows: [{ payload }], rowCount: 1 }
          }

          if (sql.includes('FROM user_preferences WHERE user_id = $1')) {
            const res = await dynamo.send(new GetCommand({
              TableName: tableName,
              Key: { id: `PREFERENCES#${values[0]}` },
            }))
            if (!res.Item) return { rows: [], rowCount: 0 }
            return {
              rows: [{ favorites: res.Item.favorites || [], checklist: res.Item.checklist }],
              rowCount: 1,
            }
          }

          if (sql.includes('INSERT INTO user_preferences')) {
            const [userId, favoritesText, checklistText] = values
            const favorites = typeof favoritesText === 'string' ? JSON.parse(favoritesText) : favoritesText
            const checklist = typeof checklistText === 'string' ? JSON.parse(checklistText) : checklistText
            await store.putPreferences(userId, favorites, checklist)
            return { rows: [], rowCount: 1 }
          }

          if (sql.startsWith('SELECT payload FROM inventory')) {
            const rows = (await scanByPrefix('INVENTORY#'))
              .filter(item => item.inventory)
              .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
              .map(item => ({ payload: item.inventory }))
            return { rows, rowCount: rows.length }
          }

          if (sql.startsWith('INSERT INTO inventory')) {
            const [, , payloadText] = values
            const payload = typeof payloadText === 'string' ? JSON.parse(payloadText) : payloadText
            await store.putInventory(payload)
            return { rows: [{ payload }], rowCount: 1 }
          }

          if (sql.startsWith('DELETE FROM inventory')) {
            const existing = await dynamo.send(new GetCommand({
              TableName: tableName,
              Key: { id: `INVENTORY#${values[0]}` },
            }))
            if (!existing.Item) return { rows: [], rowCount: 0 }
            await store.deleteInventory(values[0])
            return { rows: [], rowCount: 1 }
          }

          return { rows: [], rowCount: 0 }
        },
        on() {},
        async end() {},
      }
    },

    createSessionStore() {
      class DynamoSessionStore extends session.Store {
        get(sid, callback) {
          dynamo.send(new GetCommand({
            TableName: tableName,
            Key: { id: `SESSION#${sid}` },
          }))
            .then(result => {
              const item = result.Item
              if (!item || (item.expiresAt && item.expiresAt <= Date.now())) {
                if (item) dynamo.send(new DeleteCommand({ TableName: tableName, Key: { id: `SESSION#${sid}` } })).catch(() => {})
                callback(null, null)
                return
              }
              callback(null, JSON.parse(item.sess))
            })
            .catch(error => callback(error))
        }

        set(sid, sess, callback) {
          const expiresAt = sess?.cookie?.expires
            ? new Date(sess.cookie.expires).getTime()
            : Date.now() + 30 * 24 * 60 * 60 * 1000
          putItem({
            id: `SESSION#${sid}`,
            entityType: 'SESSION',
            sess: JSON.stringify(sess),
            expiresAt,
            updatedAt: new Date().toISOString(),
          })
            .then(() => callback?.(null))
            .catch(error => callback?.(error))
        }

        destroy(sid, callback) {
          dynamo.send(new DeleteCommand({
            TableName: tableName,
            Key: { id: `SESSION#${sid}` },
          }))
            .then(() => callback?.(null))
            .catch(error => callback?.(error))
        }

        touch(sid, sess, callback) {
          this.set(sid, sess, callback)
        }
      }

      return new DynamoSessionStore()
    },
  }

  return store
}
