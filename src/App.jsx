import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './index.css'
import indiaStatesDistricts from './data/india-states-districts.json'

const destinations = [
  { name:'Goa', location:'Goa, India', image:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=90', price:18500, description:'Golden beaches, vibrant culture and unforgettable sunsets.', season:'Oct–Mar', type:'Beach' },
  { name:'Manali', location:'Himachal Pradesh', image:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=90', price:24900, description:'Snowy peaks, cosy cabins and thrilling mountain adventures.', season:'Oct–Jun', type:'Mountain' },
  { name:'Munnar', location:'Kerala, India', image:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=90', price:21300, description:'Misty tea gardens, waterfalls and peaceful green valleys.', season:'Sep–Mar', type:'Nature' },
  { name:'Jaipur', location:'Rajasthan, India', image:'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=90', price:16900, description:'Royal forts, colourful markets and rich desert heritage.', season:'Oct–Mar', type:'Heritage' },
  { name:'Agra', location:'Uttar Pradesh', image:'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=90', price:14500, description:'The timeless wonder of the Taj Mahal and Mughal history.', season:'Oct–Mar', type:'Heritage' },
  { name:'Tirupati', location:'Andhra Pradesh', image:'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?auto=format&fit=crop&w=1200&q=90', price:12500, description:'Sacred temples, peaceful hills and spiritual experiences.', season:'Sep–Mar', type:'Pilgrimage' },
  { name:'Hyderabad', location:'Telangana, India', image:'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=90', price:15500, description:'Historic monuments, vibrant bazaars and famous cuisine.', season:'Oct–Feb', type:'Heritage' },
  { name:'Bengaluru', location:'Karnataka, India', image:'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=90', price:17800, description:'Modern culture, lush parks and lively neighbourhood cafés.', season:'Sep–Feb', type:'City' },
  { name:'Chennai', location:'Tamil Nadu, India', image:'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=90', price:16200, description:'Beautiful beaches, temples and rich classical traditions.', season:'Nov–Feb', type:'City' },
  { name:'Visakhapatnam', location:'Andhra Pradesh', image:'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=90', price:14900, description:'Golden coastlines, green hills and scenic harbour views.', season:'Oct–Mar', type:'Beach' },
  { name:'Vijayawada', location:'Andhra Pradesh', image:'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=90', price:11200, description:'Riverfront beauty, temples and energetic city life.', season:'Oct–Mar', type:'City' },
  { name:'Araku Valley', location:'Andhra Pradesh', image:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=90', price:13600, description:'Coffee plantations, tribal culture and mist-covered hills.', season:'Sep–Feb', type:'Nature' },
  { name:'Mumbai', location:'Maharashtra, India', image:'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=90', price:20500, description:'Iconic coastlines, nightlife and unforgettable city energy.', season:'Nov–Feb', type:'City' },
  { name:'Pune', location:'Maharashtra, India', image:'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=90', price:16400, description:'Cultural landmarks, cafés and gateways to the Sahyadris.', season:'Oct–Feb', type:'City' },
  { name:'Delhi', location:'National Capital Territory', image:'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=90', price:17500, description:'Ancient monuments, grand avenues and world-famous cuisine.', season:'Oct–Mar', type:'Heritage' },
  { name:'Kolkata', location:'West Bengal, India', image:'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=90', price:15900, description:'Art, literature, colonial architecture and soulful streets.', season:'Oct–Mar', type:'Heritage' },
  { name:'Ooty', location:'Tamil Nadu, India', image:'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=90', price:19600, description:'Cool hills, botanical gardens and scenic Nilgiri railways.', season:'Oct–Jun', type:'Mountain' },
  { name:'Kodaikanal', location:'Tamil Nadu, India', image:'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=90', price:18800, description:'A serene hill retreat of lakes, forests and mountain air.', season:'Mar–Jun', type:'Mountain' },
  { name:'Udaipur', location:'Rajasthan, India', image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=90', price:19200, description:'Romantic lakes, palaces and splendid royal architecture.', season:'Sep–Mar', type:'Heritage' },
  { name:'Jaisalmer', location:'Rajasthan, India', image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=90', price:18600, description:'Golden forts, desert camps and spectacular sunset dunes.', season:'Oct–Mar', type:'Heritage' },
  { name:'Varanasi', location:'Uttar Pradesh', image:'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=90', price:13400, description:'Sacred ghats, evening ceremonies and timeless traditions.', season:'Oct–Mar', type:'Pilgrimage' },
  { name:'Rishikesh', location:'Uttarakhand, India', image:'https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1200&q=90', price:16800, description:'Yoga retreats, river adventures and Himalayan scenery.', season:'Sep–Jun', type:'Nature' },
  { name:'Shimla', location:'Himachal Pradesh', image:'https://images.unsplash.com/photo-1597074866923-dc7bc1c7f6c2?auto=format&fit=crop&w=1200&q=90', price:22600, description:'Colonial charm, mountain views and snow-covered winters.', season:'Mar–Jun', type:'Mountain' },
  { name:'Darjeeling', location:'West Bengal, India', image:'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=90', price:20400, description:'Tea gardens, toy-train rides and views of Kanchenjunga.', season:'Mar–May', type:'Mountain' },
  { name:'Srinagar', location:'Jammu & Kashmir', image:'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=90', price:27800, description:'Houseboats, gardens and breathtaking Himalayan lakes.', season:'Apr–Oct', type:'Nature' },
  { name:'Amritsar', location:'Punjab, India', image:'https://images.unsplash.com/photo-1588092311176-8a3c3ea6e0fb?auto=format&fit=crop&w=1200&q=90', price:14200, description:'The Golden Temple, heritage streets and warm Punjabi spirit.', season:'Oct–Mar', type:'Pilgrimage' },
  { name:'Lucknow', location:'Uttar Pradesh', image:'https://images.unsplash.com/photo-1590050752117-238cb0fb3d6e?auto=format&fit=crop&w=1200&q=90', price:13800, description:'Nawabi heritage, architectural splendour and royal cuisine.', season:'Oct–Mar', type:'Heritage' },
  { name:'Bhopal', location:'Madhya Pradesh', image:'https://images.unsplash.com/photo-1602643163983-ed0babc39797?auto=format&fit=crop&w=1200&q=90', price:12100, description:'Historic lakes, museums and a blend of old and new India.', season:'Oct–Mar', type:'City' },
  { name:'Indore', location:'Madhya Pradesh', image:'https://images.unsplash.com/photo-1593697821252-0c9137d9fc45?auto=format&fit=crop&w=1200&q=90', price:11900, description:'Street-food flavours, palaces and energetic markets.', season:'Oct–Mar', type:'City' },
  { name:'Ahmedabad', location:'Gujarat, India', image:'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=90', price:15200, description:'Heritage districts, textile culture and modern creativity.', season:'Nov–Feb', type:'Heritage' },
  { name:'Surat', location:'Gujarat, India', image:'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=90', price:14600, description:'Riverfront spaces, lively markets and a thriving coastal culture.', season:'Nov–Feb', type:'City' },
  { name:'Kochi', location:'Kerala, India', image:'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=90', price:19800, description:'Historic ports, art cafés and breezy backwater sunsets.', season:'Sep–Mar', type:'Nature' },
  { name:'Madurai', location:'Tamil Nadu, India', image:'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=90', price:12800, description:'Ancient temple architecture and celebrated Tamil traditions.', season:'Oct–Mar', type:'Pilgrimage' },
  { name:'Coimbatore', location:'Tamil Nadu, India', image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=90', price:13700, description:'Mountain gateways, markets and southern hospitality.', season:'Sep–Mar', type:'City' },
  { name:'Gangtok', location:'Sikkim, India', image:'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1200&q=90', price:23800, description:'Monasteries, mountain roads and Himalayan panoramas.', season:'Mar–Jun', type:'Mountain' },
  { name:'Guwahati', location:'Assam, India', image:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=90', price:17600, description:'River scenery, temples and the gateway to Northeast India.', season:'Oct–Apr', type:'Nature' },
  { name:'Shillong', location:'Meghalaya, India', image:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=90', price:21400, description:'Waterfalls, pine forests and beautiful hilltop viewpoints.', season:'Sep–May', type:'Nature' },
  { name:'Puducherry', location:'Puducherry, India', image:'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=90', price:15800, description:'French streets, peaceful beaches and relaxed coastal cafés.', season:'Oct–Mar', type:'Beach' },
]

const additionalPlaces = [
  ['Raipur','Chhattisgarh','City'],['Bilaspur','Chhattisgarh','Nature'],
  ['Daman','Dadra and Nagar Haveli and Daman and Diu','Beach'],['Silvassa','Dadra and Nagar Haveli and Daman and Diu','Nature'],
  ['Leh','Ladakh','Mountain'],['Nubra Valley','Ladakh','Mountain'],['Pangong Lake','Ladakh','Nature'],['Kargil','Ladakh','Heritage'],
  ['Gulmarg','Jammu & Kashmir','Mountain'],['Pahalgam','Jammu & Kashmir','Nature'],['Sonamarg','Jammu & Kashmir','Mountain'],['Jammu','Jammu & Kashmir','Pilgrimage'],
  ['Dharamshala','Himachal Pradesh','Nature'],['Spiti Valley','Himachal Pradesh','Mountain'],['Kasol','Himachal Pradesh','Nature'],['Dalhousie','Himachal Pradesh','Mountain'],['Kullu','Himachal Pradesh','Mountain'],['Tirthan Valley','Himachal Pradesh','Nature'],
  ['Mussoorie','Uttarakhand','Mountain'],['Nainital','Uttarakhand','Nature'],['Auli','Uttarakhand','Mountain'],['Haridwar','Uttarakhand','Pilgrimage'],['Kedarnath','Uttarakhand','Pilgrimage'],['Badrinath','Uttarakhand','Pilgrimage'],['Jim Corbett','Uttarakhand','Nature'],['Almora','Uttarakhand','Mountain'],
  ['Jodhpur','Rajasthan','Heritage'],['Pushkar','Rajasthan','Pilgrimage'],['Mount Abu','Rajasthan','Nature'],['Bikaner','Rajasthan','Heritage'],['Ranthambore','Rajasthan','Nature'],
  ['Mathura','Uttar Pradesh','Pilgrimage'],['Vrindavan','Uttar Pradesh','Pilgrimage'],['Ayodhya','Uttar Pradesh','Pilgrimage'],['Prayagraj','Uttar Pradesh','Pilgrimage'],['Fatehpur Sikri','Uttar Pradesh','Heritage'],
  ['Khajuraho','Madhya Pradesh','Heritage'],['Sanchi','Madhya Pradesh','Heritage'],['Pachmarhi','Madhya Pradesh','Nature'],['Gwalior','Madhya Pradesh','Heritage'],['Jabalpur','Madhya Pradesh','Nature'],
  ['Kutch','Gujarat','Nature'],['Dwarka','Gujarat','Pilgrimage'],['Somnath','Gujarat','Pilgrimage'],['Gir National Park','Gujarat','Nature'],['Statue of Unity','Gujarat','Heritage'],
  ['Hampi','Karnataka','Heritage'],['Mysuru','Karnataka','Heritage'],['Coorg','Karnataka','Nature'],['Gokarna','Karnataka','Beach'],['Badami','Karnataka','Heritage'],['Udupi','Karnataka','Pilgrimage'],['Chikmagalur','Karnataka','Nature'],
  ['Lonavala','Maharashtra','Nature'],['Mahabaleshwar','Maharashtra','Nature'],['Nashik','Maharashtra','Pilgrimage'],['Ajanta Caves','Maharashtra','Heritage'],['Ellora Caves','Maharashtra','Heritage'],
  ['Rameswaram','Tamil Nadu','Pilgrimage'],['Kanyakumari','Tamil Nadu','Beach'],['Mahabalipuram','Tamil Nadu','Heritage'],['Thanjavur','Tamil Nadu','Heritage'],['Yercaud','Tamil Nadu','Nature'],
  ['Wayanad','Kerala','Nature'],['Thekkady','Kerala','Nature'],['Varkala','Kerala','Beach'],['Kovalam','Kerala','Beach'],['Kumarakom','Kerala','Nature'],
  ['Puri','Odisha','Beach'],['Konark','Odisha','Heritage'],['Chilika Lake','Odisha','Nature'],['Bhubaneswar','Odisha','Heritage'],
  ['Bodh Gaya','Bihar','Pilgrimage'],['Nalanda','Bihar','Heritage'],['Rajgir','Bihar','Heritage'],['Ranchi','Jharkhand','Nature'],['Deoghar','Jharkhand','Pilgrimage'],
  ['Sundarbans','West Bengal','Nature'],['Kalimpong','West Bengal','Mountain'],['Kaziranga','Assam','Nature'],['Majuli','Assam','Nature'],
  ['Cherrapunji','Meghalaya','Nature'],['Dawki','Meghalaya','Nature'],['Mawlynnong','Meghalaya','Nature'],['Tawang','Arunachal Pradesh','Mountain'],['Ziro','Arunachal Pradesh','Nature'],['Bomdila','Arunachal Pradesh','Mountain'],
  ['Kohima','Nagaland','Heritage'],['Imphal','Manipur','City'],['Loktak Lake','Manipur','Nature'],['Aizawl','Mizoram','Nature'],['Agartala','Tripura','Heritage'],
  ['Pelling','Sikkim','Mountain'],['Lachung','Sikkim','Mountain'],['Namchi','Sikkim','Nature'],['Port Blair','Andaman & Nicobar Islands','Beach'],['Swaraj Dweep','Andaman & Nicobar Islands','Beach'],['Neil Island','Andaman & Nicobar Islands','Beach'],
  ['Lakshadweep','Lakshadweep','Beach'],['Kurukshetra','Haryana','Heritage'],['Patiala','Punjab','Heritage'],['Chandigarh','Chandigarh','City'],
]

const destinationImages={
  Beach:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=90',
  Mountain:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=90',
  Nature:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=90',
  Heritage:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=90',
  Pilgrimage:'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=90',
  City:'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=90',
}

destinations.push(...additionalPlaces.map(([name,state,type])=>({
  name,
  state,
  location:`${state}, India`,
  image:destinationImages[type],
  price:null,
  description:`Explore ${name} in ${state}. Check official local information before travelling.`,
  season:'Check local conditions',
  type,
})))

const regionAliases={
  'Andaman & Nicobar Islands':'Andaman and Nicobar Islands',
  'Jammu & Kashmir':'Jammu and Kashmir',
  'National Capital Territory':'Delhi',
}

function destinationRegion(item){
  const region=item.state||item.location.split(',').map(part=>part.trim()).filter(part=>part&&part!=='India').pop()||''
  return regionAliases[region]||region
}

function destinationInputValue(item){
  const region=destinationRegion(item)
  return item.name.toLowerCase()===region.toLowerCase()?item.name:`${item.name}, ${region}`
}

indiaStatesDistricts.forEach(({state,districts})=>{
  districts.forEach(name=>{
    const existing=destinations.find(item=>item.name.toLowerCase()===name.toLowerCase()&&destinationRegion(item)===state)
    if(existing){
      existing.district=true
      existing.state=state
      return
    }
    destinations.push({
      name,
      state,
      location:`${name}, ${state}, India`,
      image:destinationImages.Nature,
      price:null,
      description:`Explore ${name} district in ${state}. Check official local information before travelling.`,
      season:'Check local conditions',
      type:'District',
      district:true,
    })
  })
})

const hotels = [
  { name:'Azure Sands Resort', location:'Calangute, Goa', rating:'4.8', price:6200, image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85' },
  { name:'Snow Valley Inn', location:'Old Manali', rating:'4.6', price:4800, image:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=85' },
  { name:'Backwater Haven', location:'Alleppey, Kerala', rating:'4.7', price:5400, image:'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85' },
  { name:'Hawa Mahal Heritage Hotel', location:'Jaipur, Rajasthan', rating:'4.7', price:3900, image:'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85' },
  { name:'Taj Ganges View', location:'Agra, Uttar Pradesh', rating:'4.8', price:5100, image:'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=85' },
  { name:'Charminar Palace Stay', location:'Hyderabad, Telangana', rating:'4.5', price:4200, image:'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=85' },
  { name:'Bengaluru Central Suites', location:'Bengaluru, Karnataka', rating:'4.6', price:4600, image:'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=900&q=85' },
  { name:'Marina Bay Residency', location:'Chennai, Tamil Nadu', rating:'4.4', price:3700, image:'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=85' },
  { name:'Bay of Bengal Hotel', location:'Visakhapatnam, Andhra Pradesh', rating:'4.5', price:3500, image:'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=900&q=85' },
  { name:'Mumbai Sea View Hotel', location:'Mumbai, Maharashtra', rating:'4.7', price:6800, image:'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=900&q=85' },
  { name:'Kolkata Heritage Inn', location:'Kolkata, West Bengal', rating:'4.4', price:3300, image:'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=900&q=85' },
  { name:'Nilgiri Hills Resort', location:'Ooty, Tamil Nadu', rating:'4.6', price:4400, image:'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=85' },
  { name:'Lake Pichola Palace', location:'Udaipur, Rajasthan', rating:'4.9', price:6900, image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=85' },
  { name:'Ganges Riverside Hotel', location:'Varanasi, Uttar Pradesh', rating:'4.5', price:3100, image:'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=85' },
  { name:'Dal Lake Houseboat', location:'Srinagar, Jammu & Kashmir', rating:'4.8', price:6500, image:'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85' },
]

const sportsEvents = [
  { competition:'IPL', city:'Hyderabad', venue:'Rajiv Gandhi International Cricket Stadium', price:1200 },
  { competition:'IPL', city:'Mumbai', venue:'Wankhede Stadium', price:1800 },
  { competition:'PKL', city:'Pune', venue:'Shree Shiv Chhatrapati Sports Complex', price:650 },
  { competition:'PKL', city:'Bengaluru', venue:'Sree Kanteerava Indoor Stadium', price:700 },
]

const sportsMatches = {
  IPL:['CSK vs RCB','MI vs KKR','RCB vs SRH'],
  PKL:['Patna Pirates vs Jaipur Pink Panthers','Bengaluru Bulls vs Puneri Paltan','U Mumba vs Tamil Thalaivas'],
}

const defaultTrainCompartments = [
  { class:'Sleeper Class (SL)', coach:'S1', layout:'sleeper' },
  { class:'AC 3 Tier (3A)', coach:'B1', layout:'3a' },
  { class:'AC 2 Tier (2A)', coach:'A1', layout:'2a' },
]

const stadiumSections = [
  { name:'North Stand', prefix:'N' },
  { name:'West Stand', prefix:'W' },
  { name:'East Stand', prefix:'E' },
  { name:'South Stand', prefix:'S' },
]

const flightCabinOptions = [
  { name:'Standard Economy', description:'Standard cabin seats', priceExtra:0, layout:'economy' },
  { name:'Extra-Legroom Economy', description:'Additional legroom', priceExtra:900, layout:'economy' },
  { name:'Front-of-Cabin Economy', description:'Economy seats near the front', priceExtra:700, layout:'economy' },
  { name:'Premium Economy', description:'Wider seats and extra space', priceExtra:2800, layout:'premium' },
  { name:'Business Class', description:'Wider seats with more room', priceExtra:8500, layout:'business' },
  { name:'First Class', description:'A spacious premium cabin', priceExtra:15000, layout:'first' },
]

const flightSeatOptions = [
  'Window',
  'Aisle',
  'Over the Wing',
]

const internationalAirports=[
  {city:'Delhi',code:'DEL',name:'Indira Gandhi International Airport'},
  {city:'Mumbai',code:'BOM',name:'Chhatrapati Shivaji Maharaj International Airport'},
  {city:'Bengaluru',code:'BLR',name:'Kempegowda International Airport'},
  {city:'Hyderabad',code:'HYD',name:'Rajiv Gandhi International Airport'},
  {city:'Chennai',code:'MAA',name:'Chennai International Airport'},
  {city:'Kolkata',code:'CCU',name:'Netaji Subhas Chandra Bose International Airport'},
  {city:'Kochi',code:'COK',name:'Cochin International Airport'},
  {city:'Ahmedabad',code:'AMD',name:'Sardar Vallabhbhai Patel International Airport'},
  {city:'Goa - Dabolim',code:'GOI',name:'Dabolim Airport'},
  {city:'Goa - Mopa',code:'GOX',name:'Manohar International Airport'},
  {city:'Thiruvananthapuram',code:'TRV',name:'Thiruvananthapuram International Airport'},
  {city:'Kozhikode',code:'CCJ',name:'Calicut International Airport'},
  {city:'Mangaluru',code:'IXE',name:'Mangaluru International Airport'},
  {city:'Pune',code:'PNQ',name:'Pune International Airport'},
  {city:'Lucknow',code:'LKO',name:'Chaudhary Charan Singh International Airport'},
  {city:'Amritsar',code:'ATQ',name:'Sri Guru Ram Dass Jee International Airport'},
  {city:'Jaipur',code:'JAI',name:'Jaipur International Airport'},
  {city:'Guwahati',code:'GAU',name:'Lokpriya Gopinath Bordoloi International Airport'},
  {city:'Tiruchirappalli',code:'TRZ',name:'Tiruchirappalli International Airport'},
  {city:'Madurai',code:'IXM',name:'Madurai Airport'},
  {city:'Coimbatore',code:'CJB',name:'Coimbatore International Airport'},
  {city:'Bhubaneswar',code:'BBI',name:'Biju Patnaik International Airport'},
]

function airportValue(airport){
  return `${airport.city} (${airport.code})`
}

function findInternationalAirport(value){
  return internationalAirports.find(airport=>airportValue(airport).toLowerCase()===value.trim().toLowerCase())
}

function Icon({ name, size=20 }) {
  const icons={
    compass:<><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9z"/></>,
    pin:<><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    users:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    menu:<><path d="M4 6h16M4 12h16M4 18h16"/></>,
    close:<><path d="M18 6 6 18M6 6l12 12"/></>,
    heart:<><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/></>,
    arrow:<><path d="M5 12h14M13 6l6 6-6 6"/></>,
    shield:<><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3z"/><path d="m9 12 2 2 4-4"/></>,
    wallet:<><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4M2 9h20"/></>,
    guide:<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></>,
    mobile:<><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></>,
    download:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function money(value){ return `₹${value.toLocaleString('en-IN')}` }

async function apiRequest(url,options={}){
  const headers={...options.headers}
  if(options.body!==undefined)headers['Content-Type']='application/json'
  const response=await fetch(url,{
    ...options,
    credentials:'same-origin',
    headers,
    body:options.body===undefined?undefined:JSON.stringify(options.body),
  })
  let data
  try{data=await response.json()}catch{data=null}
  if(!response.ok)throw new Error(data?.error||`Request failed (${response.status}).`)
  if(!data)throw new Error('The server returned an invalid response.')
  return data
}

function distanceInKm(lat1,lon1,lat2,lon2){
  const radians=value=>value*Math.PI/180
  const deltaLat=radians(lat2-lat1)
  const deltaLon=radians(lon2-lon1)
  const a=Math.sin(deltaLat/2)**2+Math.cos(radians(lat1))*Math.cos(radians(lat2))*Math.sin(deltaLon/2)**2
  return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))
}

function downloadTicket(ticket){
  const clean=value=>String(value??'').replace(/[^\x20-\x7E]/g,'?').replace(/([\\()])/g,'\\$1')
  const text=(value,x,y,size,color='0.09 0.20 0.30')=>`BT /F1 ${size} Tf ${color} rg ${x} ${y} Td (${clean(value)}) Tj ET`
  const passengers=ticket.passengerDetails?.length?ticket.passengerDetails:[{name:ticket.passengerName,age:ticket.passengerAge}]
  const commands=[
    'q 0.09 0.20 0.30 rg 0 760 595 82 re f Q',
    'q 0.65 0.84 0.95 RG 2 w 55 791 m 70 806 l 85 791 l 70 776 l h S Q',
    'q 0.65 0.84 0.95 rg 70 801 m 76 784 l 64 790 l h f Q',
    text('TravelGo',98,790,24,'1 1 1'),
    text('DEMO E-TICKET',414,792,12,'1 1 1'),
    text('DEMO TICKET - NOT VALID FOR TRAVEL',45,735,10,'0.73 0.39 0.20'),
    text(`Booking reference: ${ticket.id}`,45,711,12),
    text(ticket.name,45,680,20),
    text(`Route: ${ticket.location||'Not applicable'}`,45,649,12),
    text(`Travel date: ${ticket.date}`,45,624,12),
    text(`Transport: ${ticket.kind}${ticket.cabinClass?` - ${ticket.cabinClass}`:''}`,45,599,12),
    text(`Selected seats: ${ticket.seatNumbers?.join(', ')||'Not applicable'}`,45,574,12),
    ...(ticket.seatType?[text(`Seat preference: ${ticket.seatType}`,45,552,11)]:[]),
    ...(ticket.section?[text(`Stadium section: ${ticket.section}`,45,552,11)]:[]),
    ...(ticket.compartment?[text(`Coach: ${ticket.compartment.coach} · ${ticket.compartment.class}`,45,552,11)]:[]),
    text('TRAVELLERS',45,535,11,'0.09 0.46 0.68'),
    ...passengers.map((passenger,index)=>text(`${index+1}. ${passenger.name||'Traveller'}${passenger.age?` - Age ${passenger.age}`:''}`,55,510-index*21,11)),
    text(`Travellers: ${ticket.travellers}`,45,365,12),
    text(`Fare per traveller: INR ${Number(ticket.pricePerTraveller||0).toLocaleString('en-IN')}`,45,340,12),
    'q 0.93 0.96 0.97 rg 40 282 515 38 re f Q',
    text(`TOTAL AMOUNT: INR ${Number(ticket.totalAmount||0).toLocaleString('en-IN')}`,55,296,15),
    text('This is a demo booking. No payment was collected and no real reservation was made.',45,245,9,'0.42 0.51 0.58'),
  ].join('\n')
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`,
  ]
  let pdf='%PDF-1.4\n'
  const offsets=[0]
  objects.forEach((object,index)=>{
    offsets.push(pdf.length)
    pdf+=`${index+1} 0 obj\n${object}\nendobj\n`
  })
  const xrefOffset=pdf.length
  pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`
  offsets.slice(1).forEach(offset=>{pdf+=`${String(offset).padStart(10,'0')} 00000 n \n`})
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}))
  const link=document.createElement('a')
  link.href=url
  link.download=`TravelGo-${ticket.id}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(()=>URL.revokeObjectURL(url),1000)
}

export default function App(){
  return /^\/admin\/?$/.test(window.location.pathname)?<AdminPortal/>:<TravellerApp/>
}

function TravellerApp(){
  const [view,setView]=useState('home')
  const [viewHistory,setViewHistory]=useState([])
  const [menuOpen,setMenuOpen]=useState(false)
  const [authOpen,setAuthOpen]=useState(false)
  const [authMode,setAuthMode]=useState('login')
  const [query,setQuery]=useState('')
  const [origin,setOrigin]=useState('')
  const [destination,setDestination]=useState('')
  const [travellers,setTravellers]=useState('1')
  const [routeSearched,setRouteSearched]=useState(false)
  const [travelDate,setTravelDate]=useState('')
  const [toast,setToast]=useState('')
  const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem('travelgo-favorites')||'[]'))
  const [bookings,setBookings]=useState([])
  const [inventory,setInventory]=useState([])
  const [booking,setBooking]=useState(null)
  const [ticketBooking,setTicketBooking]=useState(null)
  const [user,setUser]=useState(null)
  const [accountReady,setAccountReady]=useState(false)
  const [filters,setFilters]=useState({ type:'All', budget:'All', region:'All states & UTs' })
  const [checklist,setChecklist]=useState(()=>JSON.parse(localStorage.getItem('travelgo-checklist')||'[true,false,false,false,false]'))
  const [selectedDestination,setSelectedDestination]=useState(null)
  const [nearbyLocationQuery,setNearbyLocationQuery]=useState('')

  const notify=(message)=>{
    setToast(message); window.clearTimeout(window.__travelgoToast)
    window.__travelgoToast=window.setTimeout(()=>setToast(''),2600)
  }

  useEffect(()=>{
    let active=true
    const loadAccount=async()=>{
      try{
        const {user:sessionUser}=await apiRequest('/api/auth/session')
        if(!active)return
        if(sessionUser?.role==='traveller'){
          const account=await apiRequest('/api/me')
          if(!active)return
          setUser(account.user)
          setBookings(account.bookings)
          setFavorites(account.favorites)
          setChecklist(account.checklist)
        }
      }catch(error){
        if(active)notify(`Account data could not be loaded: ${error.message}`)
      }finally{
        if(active)setAccountReady(true)
      }
    }
    loadAccount()
    apiRequest('/api/inventory')
      .then(({items})=>{if(active)setInventory(items)})
      .catch(error=>{if(active)notify(`Travel listings could not be loaded: ${error.message}`)})
    return ()=>{active=false}
  },[])

  useEffect(()=>{
    if(!user){
      localStorage.setItem('travelgo-favorites',JSON.stringify(favorites))
      localStorage.setItem('travelgo-checklist',JSON.stringify(checklist))
      return
    }
    if(!accountReady)return
    apiRequest('/api/me/preferences',{method:'PUT',body:{favorites,checklist}})
      .catch(error=>notify(`Your preferences could not be saved: ${error.message}`))
  },[user,favorites,checklist,accountReady])

  const navigate=(next)=>{
    if(next!==view)setViewHistory(history=>[...history,view])
    setView(next); setMenuOpen(false); window.scrollTo({top:0,behavior:'smooth'})
  }
  const goBack=()=>{
    const previous=viewHistory[viewHistory.length-1]||'home'
    setViewHistory(history=>history.slice(0,-1))
    setView(previous); setMenuOpen(false); window.scrollTo({top:0,behavior:'smooth'})
  }
  const toggleFavorite=(name)=>setFavorites(current=>current.includes(name)?current.filter(x=>x!==name):[...current,name])
  const startBooking=(item)=>{
    const availableSeats=Number(item.availableSeats||item.available||item.quantity||travellers)
    const quantity=Math.min(Number(item.quantity||travellers),availableSeats)
    const isHotel=item.kind==='Hotel'
    const isFlight=item.kind==='Flight booking'
    const compartments=item.kind==='Train booking'?(item.compartments||defaultTrainCompartments):undefined
    setBooking({...item,compartments,selectedCompartment:compartments?.[0],basePrice:isFlight?Number(item.price||0):undefined,cabinClass:isFlight?(item.cabinClass||flightCabinOptions[0].name):undefined,travelDate,availableSeats,quantity:String(isHotel?quantity:1),selectedSeats:[],selectedSection:'North Stand',step:item.step||(isHotel?'travellers':item.kind==='Train booking'?'compartments':isFlight?'cabins':'seats')})
  }
  const openBooking=(item)=>{
    if(!user){
      setAuthMode('login')
      setAuthOpen(true)
      notify('Please log in or register before booking')
      return
    }
    startBooking(item)
  }
  const searchRoute=()=>{setRouteSearched(true);navigate('transport')}
  const filtered=useMemo(()=>{
    const rawQuery=query.trim()
    const text=rawQuery.toLowerCase()
    const matches=destinations.filter(d=>!text||`${d.name} ${d.location} ${d.description} ${destinationRegion(d)}`.toLowerCase().includes(text))
    const filteredMatches=matches.filter(d=>(filters.type==='All'||d.type===filters.type)&&(filters.budget==='All'||d.price==null||(filters.budget==='Low'?d.price<15000:filters.budget==='Medium'?d.price>=15000&&d.price<22000:d.price>=22000))&&(filters.region==='All states & UTs'||destinationRegion(d)===filters.region))
    if(!matches.length&&rawQuery&&filters.type==='All'&&filters.budget==='All'&&filters.region==='All states & UTs'){
      return [{
        name:rawQuery,
        location:`${rawQuery}, India`,
        image:destinationImages.Nature,
        price:null,
        description:'Custom search. Verify the location and travel details with official local sources.',
        season:'Check local conditions',
        type:'Custom',
      }]
    }
    return filteredMatches
  },[query,filters])

  const confirmBooking=(event)=>{
    event.preventDefault()
    const form=new FormData(event.currentTarget)
    const passengerNames=form.getAll('passengerName')
    const passengerAges=form.getAll('passengerAge')
    const passengerDetails=passengerNames.map((name,index)=>({name,age:passengerAges[index]}))
    const selectedSeats=form.getAll('seat')
    const item={
      id:`TG-${Date.now().toString().slice(-6)}`,
      name:booking.name,
      match:booking.match||'',
      location:booking.location||'',
      date:booking.travelDate||'Not selected',
      passengerName:passengerNames[0]||'',
      passengerAge:passengerAges[0]||'',
      passengerDetails,
      seatNumbers:selectedSeats,
      travellers:form.get('quantity'),
      pricePerTraveller:Number(booking.price||booking.pricePerNight||0),
      totalAmount:Number(booking.price||booking.pricePerNight||0)*Number(form.get('quantity')),
      rooms:booking.kind==='Hotel'?form.get('quantity'):undefined,
      seats:booking.kind==='Hotel'?undefined:form.get('quantity'),
      seatType:booking.seatType||'',
      cabinClass:booking.cabinClass||'',
      section:booking.kind==='Sports ticket'?booking.selectedSection:'',
      compartment:booking.selectedCompartment||null,
      status:'Demo confirmed',
      kind:booking.kind||'Package',
    }
    apiRequest('/api/bookings',{method:'POST',body:item})
      .then(({booking:savedBooking})=>{
        setBookings(current=>[savedBooking,...current])
        setBooking(null);setTicketBooking(savedBooking)
      })
      .catch(error=>notify(`Booking could not be saved: ${error.message}`))
  }

  const logout=async()=>{
    try{
      await apiRequest('/api/auth/logout',{method:'POST'})
      setUser(null);setBookings([]);setFavorites([]);setChecklist([true,false,false,false,false]);setAccountReady(true);notify('You have been logged out')
    }catch(error){
      notify(`Logout could not be completed: ${error.message}`)
    }
  }

  return (
    <>
      <header className={`nav-wrap ${view!=='home'?'nav-solid':''}`}>
        <nav className="navbar container" aria-label="Main navigation">
          <Brand onClick={()=>navigate('home')}/>
          <button className="menu-button" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Icon name={menuOpen?'close':'menu'}/></button>
          <div className={`nav-links ${menuOpen?'open':''}`}>
            {[
              ['home','Home'],['explore','Explore'],['transport','Transport'],['hotels','Hotels'],['restaurants','Restaurants'],['sports','Sports tickets'],['nearby','Nearby Places'],['guidelines','Guidelines'],['dashboard','My Trips'],
            ].map(([id,label])=><button className={view===id?'active':''} key={id} onClick={()=>navigate(id)}>{label}</button>)}
          </div>
          {!user&&<button className="mobile-auth-link" onClick={()=>{setAuthMode('login');setAuthOpen(true);setMenuOpen(false)}}>Login / Register</button>}
          {user?<button className="profile-button" onClick={()=>navigate('dashboard')}>{user.name?.[0]||'U'} <span>{user.name||'Traveller'}</span></button>:<button className="login-button" onClick={()=>{setAuthMode('login');setAuthOpen(true)}}>Login / Register</button>}
        </nav>
      </header>

      {view!=='home'&&<PageTop view={view} goBack={goBack}/>}
      {view==='home'&&<Home navigate={navigate}/>}
      {view==='explore'&&<Explore filtered={filtered} query={query} setQuery={setQuery} filters={filters} setFilters={setFilters} favorites={favorites} toggleFavorite={toggleFavorite} setSelectedDestination={setSelectedDestination} origin={origin} setOrigin={setOrigin} destination={destination} setDestination={setDestination} travelDate={travelDate} setTravelDate={setTravelDate} searchRoute={searchRoute} setRouteSearched={setRouteSearched}/>}
      {view==='nearby'&&<Nearby initialLocation={nearbyLocationQuery}/>}
      {view==='transport'&&<Transport openBooking={openBooking} notify={notify} origin={origin} destination={destination} travellers={travellers} setOrigin={setOrigin} setDestination={setDestination} setTravellers={setTravellers} routeSearched={routeSearched} setRouteSearched={setRouteSearched} inventory={inventory}/>}
      {view==='restaurants'&&<Restaurants/>}
      {view==='sports'&&<Sports openBooking={openBooking} travelDate={travelDate} setTravelDate={setTravelDate}/>}
      {view==='guidelines'&&<Guidelines checklist={checklist} setChecklist={setChecklist} notify={notify}/>}
      {view==='hotels'&&<Hotels openBooking={openBooking} initialLocation={destination} inventory={inventory}/>}
      {view==='dashboard'&&<Dashboard user={user} bookings={bookings} favorites={favorites} navigate={navigate} logout={logout} setAuthOpen={setAuthOpen}/>}
      {view==='home'&&<Footer navigate={navigate} notify={notify}/>}
      {view!=='home'&&<CompactFooter navigate={navigate}/>}

      {authOpen&&<div className="modal-backdrop" onMouseDown={()=>setAuthOpen(false)}>
        <div className="auth-modal" role="dialog" aria-modal="true" onMouseDown={e=>e.stopPropagation()}>
          <button className="modal-close" onClick={()=>setAuthOpen(false)}><Icon name="close"/></button>
          <span className="modal-mark"><Icon name="compass" size={26}/></span>
          <h2>{authMode==='login'?'Welcome back':'Create your account'}</h2><p>{authMode==='login'?'Sign in to manage your trips.':'Start planning your next journey.'}</p>
          <form onSubmit={async e=>{
            e.preventDefault();const form=new FormData(e.currentTarget)
            const contact=String(form.get('contact')||'').trim()
            const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
            const digitCount=(contact.match(/\d/g)||[]).length
            const validPhone=/^\+?[\d\s()-]+$/.test(contact)&&digitCount>=7&&digitCount<=15
            if(!validEmail&&!validPhone){notify('Enter a valid email address or phone number');return}
            try{
              const account=await apiRequest(`/api/auth/${authMode==='register'?'register':'login'}`,{
                method:'POST',
                body:{name:authMode==='register'?String(form.get('name')||'').trim():undefined,contact,password:String(form.get('password')||'')},
              })
              setUser(account.user);setBookings(account.bookings);setFavorites(account.favorites);setChecklist(account.checklist);setAccountReady(true)
              setAuthOpen(false);navigate('dashboard')
              notify(authMode==='login'?'Signed in successfully':'Account created successfully')
            }catch(error){
              notify(error.message||'Sign-in failed. Please try again.')
            }
          }}>
            {authMode==='register'&&<input name="name" required placeholder="Full name"/>}
            <input name="contact" required type="text" autoComplete="username" placeholder="Email address or mobile number"/><input name="password" required type="password" minLength="8" maxLength="72" autoComplete={authMode==='login'?'current-password':'new-password'} placeholder="Password (8+ characters)"/>
            <button type="submit" className="primary-button">{authMode==='login'?'Login':'Create Account'}</button>
          </form>
          <button className="auth-switch" onClick={()=>setAuthMode(authMode==='login'?'register':'login')}>{authMode==='login'?'New to TravelGo? Register':'Already have an account? Login'}</button>
        </div>
      </div>}

      {selectedDestination&&<div className="modal-backdrop destination-modal-backdrop" onMouseDown={()=>setSelectedDestination(null)}>
        <div className="availability-modal" role="dialog" aria-modal="true" onMouseDown={e=>e.stopPropagation()}>
          <button className="modal-close" onClick={()=>setSelectedDestination(null)} aria-label="Close"><Icon name="close"/></button>
          <img className="availability-hero" src={selectedDestination.image} alt={selectedDestination.name}/>
          <div className="availability-modal-content">
            <span className="section-kicker">{routeSearched?`Sample availability from ${origin}`:'Travel information'}</span>
            <h2>{selectedDestination.name} travel options</h2>
            <p>{selectedDestination.location} · {selectedDestination.season} · Demo inventory</p>
            <button className="destination-nearby-button" onClick={()=>{setNearbyLocationQuery(`${destinationInputValue(selectedDestination)}, India`);setSelectedDestination(null);navigate('nearby')}}><Icon name="pin" size={16}/> Find nearby places in {selectedDestination.name}</button>
            <button className="destination-nearby-button" onClick={()=>{setDestination(destinationInputValue(selectedDestination));setSelectedDestination(null);setRouteSearched(false);navigate('transport')}}><Icon name="arrow" size={16}/> Plan bus, train or flight</button>
            {routeSearched?<div className="availability-ticket-grid">
              {[
                ['🚌','Bus','VJ Travels / 12 seats','₹1,180'],
                ['🚆','Train','12701 Express / 18 seats','₹890'],
                ['✈️','Flight','IndiGo 6E / 9 seats','₹4,280'],
              ].map(([icon,label,detail,price])=><article key={label}>
                <span className="ticket-icon">{icon}</span>
                <div><h3>{label}</h3><small>{detail}</small></div>
                <strong>{price}</strong>
                <button onClick={()=>{setSelectedDestination(null);openBooking({name:`${label} to ${selectedDestination.name}`,location:`${origin} to ${selectedDestination.name}`,price:Number(price.replace(/[^\d]/g,'')),kind:`${label} booking`})}}>Select</button>
              </article>)}
            </div>:<p className="fare-gate">Choose your starting point and travel mode on the Transport page to see sample fares.</p>}
          </div>
        </div>
      </div>}

      {booking&&<div className="modal-backdrop" onMouseDown={()=>setBooking(null)}>
        <div className="booking-modal" role="dialog" aria-modal="true" onMouseDown={e=>e.stopPropagation()}>
          <button className="modal-close" onClick={()=>setBooking(null)}><Icon name="close"/></button>
          <span className="section-kicker">{booking.step==='matches'?'Step 1 · Choose a match':booking.step==='compartments'?'Step 1 · Choose a train coach':booking.step==='cabins'?'Step 1 · Choose a flight cabin':booking.step==='seats'?`${['Sports ticket','Train booking','Flight booking'].includes(booking.kind)?'Step 2':'Step 1'} · Choose seats`:booking.step==='travellers'?`${['Sports ticket','Train booking','Flight booking'].includes(booking.kind)?'Step 3':'Step 2'} · Traveller count`:`${['Sports ticket','Train booking','Flight booking'].includes(booking.kind)?'Step 4':'Step 3'} · Traveller details`}</span><h2>{booking.name}</h2>
          <div className="booking-summary">{booking.kind==='Hotel'&&<div><small>Location</small><strong>{booking.location}</strong></div>}{booking.match&&<div><small>Match</small><strong>{booking.match}</strong></div>}{booking.kind==='Train booking'&&booking.selectedCompartment&&<div><small>Class / coach</small><strong>{booking.selectedCompartment.class} · {booking.selectedCompartment.coach}</strong></div>}{booking.kind==='Flight booking'&&booking.cabinClass&&<div><small>Flight cabin</small><strong>{booking.cabinClass}</strong></div>}{booking.kind==='Sports ticket'&&booking.step==='seats'&&<div><small>Stadium section</small><strong>{booking.selectedSection}</strong></div>}<div><small>{booking.kind==='Hotel'?'Room fare':'Fare per traveller'}</small><strong>{money(booking.price||booking.pricePerNight||0)}</strong></div><div><small>Travel date</small><strong>{booking.travelDate||'Not selected'}</strong></div><div><small>{booking.kind==='Hotel'?'Available rooms':'Available seats'}</small><strong>{booking.availableSeats||0}</strong></div>{booking.seatType&&<div><small>Seat preference</small><strong>{booking.seatType}</strong></div>}{!['seats','matches','compartments','cabins'].includes(booking.step)&&<div><small>Total amount</small><strong>{money(Number(booking.price||booking.pricePerNight||0)*Number(booking.quantity||1))}</strong></div>}</div>
          <p className="demo-note">This is a demonstration. No payment is collected and no real reservation is made.</p>
          {booking.step==='matches'&&<div className="match-selection">
            <p>Choose an example {booking.competition} match at this venue. These sample fixtures are not a live schedule.</p>
            <div>{booking.matchOptions.map(match=><button type="button" key={match} onClick={()=>setBooking({...booking,match,name:`${booking.competition} · ${match}`,step:'seats'})}><strong>{match}</strong><span>{booking.location}</span></button>)}</div>
          </div>}
          {booking.step==='compartments'&&<TrainCompartmentSelect booking={booking} setBooking={setBooking}/>}
          {booking.step==='cabins'&&<FlightCabinSelect booking={booking} setBooking={setBooking}/>}
          {booking.step==='seats'&&<div className="seat-selection">
            <p>{booking.kind==='Bus booking'?'Seats shown from the front of the bus.':booking.kind==='Flight booking'?'Aircraft seating shown from the nose toward the rear.':booking.kind==='Sports ticket'?'Select a stadium stand, then choose seats in that section.':'Choose the seats you would like to reserve.'}</p>
            {booking.kind==='Bus booking'?<BusSeatMap booking={booking} setBooking={setBooking}/>:booking.kind==='Flight booking'?<FlightSeatMap booking={booking} setBooking={setBooking}/>:booking.kind==='Sports ticket'?<StadiumSeatMap booking={booking} setBooking={setBooking}/>:<TrainSeatMap booking={booking} setBooking={setBooking}/>}
            <p className="seat-selection-note">{booking.selectedSeats.length} of 6 seats selected · {booking.availableSeats} available</p>
            <button className="primary-button" type="button" disabled={!booking.selectedSeats.length} onClick={()=>setBooking({...booking,quantity:String(booking.selectedSeats.length),step:'travellers'})}>Continue</button>
          </div>}
          {booking.step==='travellers'&&<div className="booking-step">
            <label>{booking.kind==='Hotel'?'How many rooms?':'How many travellers?'}<select value={booking.quantity||'1'} onChange={event=>setBooking({...booking,quantity:event.target.value})}>{Array.from({length:Math.max(1,Math.min(6,booking.kind==='Hotel'?Number(booking.availableSeats||1):booking.selectedSeats.length))},(_,index)=>index+1).map(count=><option key={count} value={String(count)}>{count} {booking.kind==='Hotel'?(count===1?'room':'rooms'):(count===1?'traveller':'travellers')}</option>)}</select></label>
            <button className="primary-button" type="button" onClick={()=>setBooking({...booking,step:'passengers'})}>Continue</button>
          </div>}
          {booking.step==='passengers'&&<form onSubmit={confirmBooking}>
            <input type="hidden" name="quantity" value={booking.quantity||'1'}/>
            {booking.selectedSeats.slice(0,Number(booking.quantity||1)).map(seat=><input key={seat} type="hidden" name="seat" value={seat}/>)}
            {booking.kind!=='Hotel'&&<p className="selected-seat-summary">Selected seats: {booking.selectedSeats.slice(0,Number(booking.quantity||1)).join(', ')}</p>}
            <div className="passenger-fields">
              {Array.from({length:Number(booking.quantity||1)},(_,index)=><div className="passenger-row" key={index}>
                <strong>Traveller {index+1}</strong>
                <label>Name<input name="passengerName" required autoComplete={index===0?'name':'off'} placeholder={`Traveller ${index+1} name`}/></label>
                <label>Age<input name="passengerAge" required type="number" min="1" max="120" placeholder="Age"/></label>
              </div>)}
            </div>
            <button className="primary-button" type="submit">Save Demo Booking</button>
          </form>}
        </div>
      </div>}
      {ticketBooking&&<div className="modal-backdrop ticket-backdrop" onMouseDown={()=>setTicketBooking(null)}>
        <div className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-title" onMouseDown={event=>event.stopPropagation()}>
          <button className="modal-close" onClick={()=>setTicketBooking(null)} aria-label="Close ticket"><Icon name="close"/></button>
          <div className="booking-success" role="status">
            <div className="success-confetti" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
            <span className="success-check"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none"/><path d="m14 27 8 8 17-18" fill="none"/></svg></span>
            <strong>Booked Successfully!</strong>
            <span>Your demo booking is confirmed. Your ticket is ready below.</span>
          </div>
          <article className="travel-ticket">
            <header className="ticket-header">
              <div className="ticket-brand"><span className="brand-mark"><Icon name="compass" size={22}/></span><strong>Travel<span>Go</span></strong></div>
              <span>e-Ticket</span>
            </header>
            <div className="ticket-demo-label">Demo booking · Not valid for travel</div>
            <h2 id="ticket-title">Your ticket is ready</h2>
            <p className="ticket-reference">{ticketBooking.id} · {ticketBooking.kind}</p>
            {ticketBooking.match&&<div className="ticket-match"><small>Sample match</small><strong>{ticketBooking.match}</strong></div>}
            <div className="ticket-route"><small>{ticketBooking.kind==='Hotel'?'Stay':'Route'}</small><strong>{ticketBooking.location||'Travel booking'}</strong></div>
            <div className="ticket-facts">
              <div><small>Travel date</small><strong>{ticketBooking.date}</strong></div>
              <div><small>Travellers</small><strong>{ticketBooking.travellers}</strong></div>
              <div><small>Seats</small><strong>{ticketBooking.seatNumbers?.join(', ')||'Not assigned'}</strong></div>
              <div><small>Fare each</small><strong>{money(ticketBooking.pricePerTraveller||0)}</strong></div>
              {ticketBooking.seatType&&<div><small>Seat preference</small><strong>{ticketBooking.seatType}</strong></div>}
              {ticketBooking.cabinClass&&<div><small>Flight cabin</small><strong>{ticketBooking.cabinClass}</strong></div>}
              {ticketBooking.section&&<div><small>Stadium section</small><strong>{ticketBooking.section}</strong></div>}
              {ticketBooking.compartment&&<div><small>Train coach</small><strong>{ticketBooking.compartment.class} · {ticketBooking.compartment.coach}</strong></div>}
            </div>
            <section className="ticket-passengers"><h3>Traveller details</h3>{ticketBooking.passengerDetails.map((passenger,index)=><div key={`${passenger.name}-${index}`}><span>{index+1}. {passenger.name}</span><span>Age {passenger.age}</span></div>)}</section>
            <div className="ticket-total"><span>Total amount</span><strong>{money(ticketBooking.totalAmount||0)}</strong></div>
            <p className="ticket-disclaimer">This is a demo booking. No payment was collected and no real reservation was made.</p>
          </article>
          {['Bus booking','Train booking'].includes(ticketBooking.kind)&&<LiveLocation/>}
          <div className="ticket-actions">
            <button className="primary-button" onClick={()=>downloadTicket(ticketBooking)}><Icon name="download" size={17}/> Download PDF</button>
            <button className="ticket-done-button" onClick={()=>setTicketBooking(null)}>Done</button>
          </div>
        </div>
      </div>}
      {toast&&<div className="toast">{toast}</div>}
    </>
  )
}

function BookingSeat({booking,setBooking,seat,label=seat,className='',style={}}){
  const selected=booking.selectedSeats.includes(seat)
  const limitReached=booking.selectedSeats.length>=6
  const toggle=()=>setBooking({...booking,selectedSeats:selected?booking.selectedSeats.filter(item=>item!==seat):[...booking.selectedSeats,seat]})
  return <button type="button" className={`booking-seat ${className} ${selected?'selected':''}`} style={style} aria-pressed={selected} disabled={!selected&&limitReached} onClick={toggle}>{label}</button>
}

function BusSeatMap({booking,setBooking}){
  const seats=Array.from({length:Math.min(24,booking.availableSeats)},(_,index)=>index)
  return <div className="bus-layout">
    <div className="bus-front"><span>FRONT OF BUS</span><strong>Driver / windshield ↑</strong></div>
    <div className="bus-seat-map" aria-label="Bus seat map, viewed from the front">
      {seats.map(index=>{
        const column=index%4
        const seat=`B${String(index+1).padStart(2,'0')}`
        return <BookingSeat key={seat} booking={booking} setBooking={setBooking} seat={seat} className="bus-seat" style={{gridColumn:column<2?column+1:column+2,gridRow:Math.floor(index/4)+1}}/>
      })}
    </div>
    <div className="seat-map-legend"><span><i className="legend-available"/> Available</span><span><i className="legend-selected"/> Selected</span><span><i className="legend-aisle"/> Aisle</span></div>
  </div>
}

function FlightSeatMap({booking,setBooking}){
  const cabin=flightCabinOptions.find(option=>option.name===booking.cabinClass)||flightCabinOptions[0]
  const seatLetters=cabin.layout==='first'?['A','F']:cabin.layout==='business'?['A','C','D','F']:['A','B','C','D','E','F']
  const middle=seatLetters.length/2
  const seats=Array.from({length:Math.min(24,booking.availableSeats)},(_,index)=>index)
  return <div className="plane-layout">
    <div className="plane-nose"><span>FRONT OF AIRCRAFT ↑</span><strong>{cabin.name} · Flight deck</strong></div>
    <div className={`plane-seat-map plane-seat-layout-${cabin.layout}`} aria-label={`${cabin.name} aircraft seat map, viewed from the front`}>
      {seats.map(index=>{
        const column=index%seatLetters.length
        const seat=`${Math.floor(index/seatLetters.length)+1}${seatLetters[column]}`
        const gridColumn=column<middle?column+1:column+2
        return <BookingSeat key={seat} booking={booking} setBooking={setBooking} seat={seat} className="plane-seat" style={{gridColumn,gridRow:Math.floor(index/seatLetters.length)+1}}/>
      })}
    </div>
    <div className="seat-map-legend"><span><i className="legend-available"/> Available</span><span><i className="legend-selected"/> Selected</span><span><i className="legend-aisle"/> Aisle</span></div>
  </div>
}

function StadiumSeatMap({booking,setBooking}){
  const sections=stadiumSections
  const selectedSection=sections.find(section=>section.name===booking.selectedSection)||sections[0]
  const seats=Array.from({length:Math.min(24,booking.availableSeats)},(_,index)=>index)
  return <div className="stadium-layout">
    <div className="stadium-overview" aria-label="Stadium overview. Select a stand.">
      <button type="button" className={`stadium-stand north ${booking.selectedSection==='North Stand'?'active':''}`} aria-pressed={booking.selectedSection==='North Stand'} onClick={()=>setBooking({...booking,selectedSection:'North Stand',selectedSeats:[]})}>North Stand</button>
      <button type="button" className={`stadium-stand west ${booking.selectedSection==='West Stand'?'active':''}`} aria-pressed={booking.selectedSection==='West Stand'} onClick={()=>setBooking({...booking,selectedSection:'West Stand',selectedSeats:[]})}>West Stand</button>
      <div className="stadium-field"><span>PLAYING FIELD</span><small>Pitch / court</small></div>
      <button type="button" className={`stadium-stand east ${booking.selectedSection==='East Stand'?'active':''}`} aria-pressed={booking.selectedSection==='East Stand'} onClick={()=>setBooking({...booking,selectedSection:'East Stand',selectedSeats:[]})}>East Stand</button>
      <button type="button" className={`stadium-stand south ${booking.selectedSection==='South Stand'?'active':''}`} aria-pressed={booking.selectedSection==='South Stand'} onClick={()=>setBooking({...booking,selectedSection:'South Stand',selectedSeats:[]})}>South Stand</button>
    </div>
    <div className="stand-seat-heading"><strong>{selectedSection.name}</strong><span>Select seats in this stand</span></div>
    <div className="stadium-seat-map" aria-label={`${selectedSection.name} seat map`}>
      {seats.map(index=>{
        const column=index%6
        const seat=`${selectedSection.prefix}${String(index+1).padStart(2,'0')}`
        return <BookingSeat key={seat} booking={booking} setBooking={setBooking} seat={seat} className="stadium-seat" style={{gridColumn:column<3?column+1:column+2,gridRow:Math.floor(index/6)+1}}/>
      })}
    </div>
    <div className="seat-map-legend"><span><i className="legend-available"/> Available</span><span><i className="legend-selected"/> Selected</span><span><i className="legend-aisle"/> Aisle</span></div>
  </div>
}

function TrainSeatMap({booking,setBooking}){
  const compartment=booking.selectedCompartment||defaultTrainCompartments[0]
  const berthLabels=compartment.layout==='2a'?['LB1','UB1','LB2','UB2','SL','SU']:['LB1','MB1','UB1','LB2','MB2','UB2','SL','SU']
  const availableBerths=Math.min(24,booking.availableSeats)
  const bays=Math.ceil(availableBerths/berthLabels.length)
  return <div className="train-overview">
    <div className="train-direction"><span>TRAIN DIRECTION ↑</span><strong>{compartment.coach} · {compartment.class}</strong></div>
    <div className={`train-coach-layout train-layout-${compartment.layout}`} aria-label={`${compartment.class} compartment ${compartment.coach} berth map`}>
      {Array.from({length:bays},(_,bayIndex)=>{
        const baySeats=berthLabels.slice(0,Math.min(berthLabels.length,availableBerths-bayIndex*berthLabels.length))
        const mainBerths=baySeats.filter(label=>!label.startsWith('S'))
        const sideBerths=baySeats.filter(label=>label.startsWith('S'))
        return <section className="train-berth-bay" key={bayIndex}>
          <strong>Bay {bayIndex+1}</strong>
          <div className="train-berth-row">
            <div className={`train-berth-main ${compartment.layout==='2a'?'two-tier':''}`}>{mainBerths.map(label=>{
              const seat=`${compartment.coach}-${bayIndex+1}-${label}`
              return <BookingSeat key={seat} booking={booking} setBooking={setBooking} seat={seat} label={`${compartment.coach} ${label}`}/>
            })}</div>
            <div className="train-aisle" aria-hidden="true">AISLE</div>
            <div className="train-berth-side">{sideBerths.map(label=>{
              const seat=`${compartment.coach}-${bayIndex+1}-${label}`
              return <BookingSeat key={seat} booking={booking} setBooking={setBooking} seat={seat} label={`${compartment.coach} ${label}`}/>
            })}</div>
          </div>
        </section>
      })}
    </div>
    <div className="seat-map-legend"><span><i className="legend-available"/> Available berth</span><span><i className="legend-selected"/> Selected</span><span><i className="legend-aisle"/> Compartment aisle</span></div>
  </div>
}

function TrainCompartmentSelect({booking,setBooking}){
  return <div className="train-compartment-select">
    <p>Choose an available coach to see its compartment and berth layout.</p>
    <div className="train-coach-options">{booking.compartments.map(compartment=><button type="button" className={booking.selectedCompartment?.coach===compartment.coach?'active':''} aria-pressed={booking.selectedCompartment?.coach===compartment.coach} key={`${compartment.class}-${compartment.coach}`} onClick={()=>setBooking({...booking,selectedCompartment:compartment})}><strong>{compartment.class}</strong><span>Coach {compartment.coach}</span><small>{compartment.layout==='2a'?'2-tier berth bay':'3-tier berth bay'}</small></button>)}</div>
    <button className="primary-button train-compartment-continue" type="button" onClick={()=>setBooking({...booking,step:'seats'})}>View compartment seats</button>
    <p className="train-demo-note">Coach plans are sample layouts. Confirm the coach diagram on the train operator's official booking service.</p>
  </div>
}

function FlightCabinSelect({booking,setBooking}){
  return <div className="flight-cabin-select">
    <p>Choose a cabin type before viewing the aircraft seat layout. Prices are illustrative demo fares.</p>
    <div className="flight-cabin-options">{flightCabinOptions.map(cabin=>{
      const fare=Number(booking.basePrice??booking.price)+cabin.priceExtra
      return <button type="button" className={booking.cabinClass===cabin.name?'active':''} aria-pressed={booking.cabinClass===cabin.name} key={cabin.name} onClick={()=>setBooking({...booking,cabinClass:cabin.name,price:fare,step:'seats'})}>
        <span className="cabin-seat-preview" aria-hidden="true">{Array.from({length:cabin.layout==='first'?2:cabin.layout==='business'?4:6},(_,index)=><i key={index}/>)}</span>
        <strong>{cabin.name}</strong><small>{cabin.description}</small><b>{money(fare)} <span>per traveller</span></b>
      </button>
    })}</div>
    <p className="flight-cabin-note">Cabin options and sample price differences vary by airline. This demo does not check live inventory.</p>
  </div>
}

function LiveLocation(){
  const [position,setPosition]=useState(null)
  const [error,setError]=useState('')
  const [watching,setWatching]=useState(false)
  const watchId=useRef(null)
  useEffect(()=>()=>{if(watchId.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId.current)},[])
  const stop=()=>{
    if(watchId.current!==null)navigator.geolocation.clearWatch(watchId.current)
    watchId.current=null
    setWatching(false)
  }
  const start=()=>{
    if(!navigator.geolocation){setError('Location is not supported by this browser.');return}
    setError('')
    watchId.current=navigator.geolocation.watchPosition(
      result=>setPosition({latitude:result.coords.latitude,longitude:result.coords.longitude,updatedAt:new Date()}),
      locationError=>{
        const messages={
          1:'Location permission was denied. Allow location access in your browser settings to try again.',
          2:'Your current location is unavailable. Try again when GPS or network location is available.',
          3:'Location request timed out. Try again.',
        }
        setError(messages[locationError.code]||'Could not get your location. Try again.')
        if(watchId.current!==null)navigator.geolocation.clearWatch(watchId.current)
        watchId.current=null
        setWatching(false)
      },
      {enableHighAccuracy:true,maximumAge:10000,timeout:20000},
    )
    setWatching(true)
  }
  const mapUrl=position?`https://www.openstreetmap.org/?mlat=${position.latitude}&mlon=${position.longitude}#map=16/${position.latitude}/${position.longitude}`:''
  return <section className="live-location-card" aria-label="Live journey location">
    <div><span className="section-kicker">For your bus or train journey</span><h3>Live location</h3><p>Share your device location with yourself while travelling. Allow location access to see updates.</p></div>
    {!watching?<button type="button" className="primary-button" onClick={start}><Icon name="pin" size={17}/> Start live location</button>:<button type="button" className="location-stop-button" onClick={stop}>Stop location</button>}
    {position&&<div className="live-location-result" aria-live="polite"><span className="location-live-dot"/><span>Updated {position.updatedAt.toLocaleTimeString()}</span><strong>{position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}</strong><a href={mapUrl} target="_blank" rel="noreferrer">Open location map <Icon name="arrow" size={14}/></a></div>}
    {error&&<p className="location-error" role="alert">{error}</p>}
    <small className="location-privacy-note">Location is shown only in this browser session; it is not sent to anyone or saved by TravelGo. Keep your location sharing within your comfort zone.</small>
  </section>
}

const travelQuotes={
  home:'Enjoy your time away and make happy memories.',
  explore:'Travel safely and enjoy every moment of your trip.',
  transport:'Wishing you a smooth and peaceful journey.',
  hotels:'Rest well, recharge, and enjoy your stay.',
  nearby:'Explore nearby, take the scenic route, and make memories.',
  guidelines:'Enjoy your trip, stay curious, and take care.',
  dashboard:'Every journey begins with a plan and becomes a memory.',
  restaurants:'A memorable journey often begins around the table.',
  sports:'Enjoy the energy, cheer loudly and travel safely.',
  admin:'Thoughtful planning makes every journey better.',
}

function QuoteBanner({view}){
  return <aside className="travel-quote" aria-label="Travel inspiration">
    <span className="quote-mark" aria-hidden="true">“</span>
    <p>{travelQuotes[view]||travelQuotes.home}</p>
    <span className="quote-flourish" aria-hidden="true">✦</span>
  </aside>
}

function PageTop({view,goBack}){
  return <div className="page-top">
    <div className="container page-top-content">
      <button className="back-button" onClick={goBack}><Icon name="arrow" size={17}/> Back</button>
      <QuoteBanner view={view}/>
    </div>
  </div>
}

function Home({navigate}){
  return <>
    <section className="hero" id="home">
      <div className="hero-overlay"></div>
      <div className="hero-content container">
        <div className="hero-copy"><span className="eyebrow">Discover the extraordinary</span><h1>Your Journey<br/><em>Starts Here!</em></h1><p>Discover amazing destinations, book unforgettable trips, and explore the world with confidence.</p></div>
        <button className="home-explore-button" onClick={()=>navigate('explore')}><span className="bubble-font">Explore now</span> <Icon name="arrow" size={19}/></button>
      </div>
    </section>
    <QuoteBanner view="home"/>
    <section className="quick-guideline-bar">
      <div className="container">
        <button onClick={()=>navigate('restaurants')}><span>01</span><div><small>Discover local flavours</small><strong>Find restaurants at your destination</strong></div><Icon name="arrow" size={17}/></button>
        <button onClick={()=>navigate('sports')}><span>02</span><div><small>Make it a match day</small><strong>Explore IPL & PKL tickets</strong></div><Icon name="arrow" size={17}/></button>
        <button onClick={()=>navigate('transport')}><span>03</span><div><small>Travel with peace of mind</small><strong>Book buses & trains, track your location</strong></div><Icon name="arrow" size={17}/></button>
      </div>
    </section>
    <Why/>
    <Testimonials/>
    <Friends/>
  </>
}

function Brand({onClick}){
  return <button type="button" className="brand" onClick={onClick} aria-label="TravelGo — Experience, not just travel">
    <img className="brand-mark" src="/travelgo-mark.png" alt=""/>
    <span className="brand-copy">
      <strong>TravelGo</strong>
      <small>Experience, not just travel</small>
      <span className="brand-spark bubble-font">Cloud Spark<span aria-hidden="true">⚡</span></span>
    </span>
  </button>
}

function Friends(){
  const cloudSparkNames=['Venkata Sai Royal','Venkata Sai Chavva','Venkata Kishore','Venkata Nandini','Sai Charan','Chathurya']
  const friendsNames=['Sagar (Pandu)','Vivek','Sai Chavva','Sai Royal','Rahul','Sham','Vardhan','Veera','Kishore','Rohini','Bindu']
  return <>
    <section className="cloud-spark-section section" aria-labelledby="cloud-spark-title">
      <div className="container">
        <h2 id="cloud-spark-title" className="friends-brand-heading bubble-font">Cloud Spark<span aria-hidden="true">⚡</span></h2>
        <ul className="friends-list">{cloudSparkNames.map(name=><li className="bubble-font" key={name}>{name}</li>)}</ul>
      </div>
    </section>
    <section className="friends-section section" aria-labelledby="friends-title">
      <div className="container">
        <span className="section-kicker">The people who make every journey special</span>
        <h2 id="friends-title" className="friends-title bubble-font">💕🥰🩵Friends United🩷💓❤️‍🔥</h2>
        <ul className="friends-list">{friendsNames.map(name=><li className="bubble-font" key={name}>{name}</li>)}</ul>
      </div>
    </section>
  </>
}

function Restaurants(){
  const [destination,setDestination]=useState('')
  const [searched,setSearched]=useState('')
  const search=(event)=>{
    event.preventDefault()
    setSearched(destination.trim())
  }
  const searches=[
    ['Local favourites','restaurants'],
    ['Cafés & bakeries','cafes'],
    ['Vegetarian dining','vegetarian restaurants'],
  ]
  return <main className="inner-page">
    <section className="page-hero compact"><div><span className="eyebrow">A taste of every place</span><h1>Find restaurants</h1></div></section>
    <div className="container content-section restaurant-page">
      <div className="restaurant-intro"><span className="section-kicker">Explore where you are going</span><h2>Find a table worth travelling for.</h2><p>Search restaurants, cafés and local favourites in your destination. Results open in Maps so you can check current listings, hours and directions.</p></div>
      <form className="restaurant-search" onSubmit={search}>
        <label htmlFor="restaurant-destination">Destination</label>
        <div><Icon name="pin" size={18}/><input id="restaurant-destination" list="restaurant-cities" value={destination} onChange={event=>setDestination(event.target.value)} placeholder="Enter a city or destination" required/><datalist id="restaurant-cities">{destinations.map(item=><option key={`${item.name}-${destinationRegion(item)}`} value={destinationInputValue(item)}/>)}</datalist></div>
        <button className="primary-button" type="submit"><Icon name="search" size={17}/> Find restaurants</button>
      </form>
      {searched?<section className="restaurant-results" aria-live="polite">
        <div className="availability-heading"><div><span className="section-kicker">Explore {searched}</span><h2>What are you craving?</h2></div><span className="demo-label">Current listings in Maps</span></div>
        <div className="restaurant-category-grid">{searches.map(([label,term],index)=><a key={term} href={`https://www.google.com/maps/search/${encodeURIComponent(`${term} in ${searched}`)}`} target="_blank" rel="noreferrer" className="restaurant-category-card"><span>{['🍽️','☕','🥗'][index]}</span><div><h3>{label}</h3><p>See nearby places, reviews and directions</p></div><Icon name="arrow" size={18}/></a>)}</div>
      </section>:<div className="restaurant-prompt"><span>🍴</span><p>Choose your destination to see restaurant searches tailored to that place.</p></div>}
      <p className="provider-note">Restaurant listings and availability are provided by Google Maps. TravelGo does not make restaurant reservations.</p>
    </div>
  </main>
}

function Sports({openBooking,travelDate,setTravelDate}){
  const [competition,setCompetition]=useState('All')
  const filteredEvents=sportsEvents.filter(event=>competition==='All'||event.competition===competition)
  return <main className="inner-page">
    <section className="page-hero compact sports-hero"><div><span className="eyebrow">Be there for the big moment</span><h1>Sports & live events</h1></div></section>
    <div className="container content-section">
      <div className="sports-intro"><div><span className="section-kicker">Your next match day</span><h2>Find games in your destination.</h2><p>Explore sample IPL cricket and PKL kabaddi venues, then try the demo ticket flow.</p></div><label>Planning for <input type="date" value={travelDate} onChange={event=>setTravelDate(event.target.value)}/></label></div>
      <div className="sports-filters" aria-label="Filter sports">{['All','IPL','PKL'].map(item=><button type="button" className={competition===item?'active':''} key={item} onClick={()=>setCompetition(item)}>{item==='All'?'All sports':item}</button>)}</div>
      <div className="sports-event-grid">{filteredEvents.map((event,index)=><article className="sports-event-card" key={`${event.competition}-${event.city}`}>
        <div className={`sports-event-art sports-art-${index%4}`}><span>{event.competition}</span><strong>{event.competition==='IPL'?'🏏':'🤼'}</strong></div>
        <div className="sports-event-content"><span className="demo-label">Sample event · check official schedule</span><h3>{event.competition==='IPL'?`IPL cricket in ${event.city}`:`PKL kabaddi in ${event.city}`}</h3><p className="sports-venue"><Icon name="pin" size={16}/>{event.venue}<br/><span>{event.city}</span></p><div className="sports-event-footer"><div><small>Demo ticket from</small><strong>{money(event.price)}</strong></div><button onClick={()=>openBooking({name:`${event.competition} match selection`,location:`${event.venue}, ${event.city}`,price:event.price,kind:'Sports ticket',availableSeats:24,step:'matches',competition:event.competition,matchOptions:sportsMatches[event.competition]})}>Book tickets</button></div></div>
      </article>)}</div>
      <p className="provider-note">Sports fixtures, dates and ticket inventory change. These are sample venues and demo prices, not live event listings.</p>
    </div>
  </main>
}

function Why(){
  return <section className="why section"><div className="container why-layout"><div className="why-image"><img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=85" alt="Sunlit mountain peaks above a quiet valley"/><div className="experience-badge"><strong>10+</strong><span>Years of<br/>experience</span></div></div><div className="why-copy"><span className="section-kicker">Why choose us</span><h2>Travel beautifully,<br/><em>plan confidently.</em></h2><p>Everything you need for a smooth and memorable journey, thoughtfully brought together in one place.</p><div className="features">{[[ 'shield','Safe & Secure','Protected booking tools and trusted guidance.'],['wallet','Best Value','Transparent prices with no hidden surprises.'],['guide','Smart Planning','Clear itineraries and helpful checklists.'],['mobile','Always with You','Easy access from every device, anywhere.']].map(([icon,title,text])=><div className="feature" key={title}><span><Icon name={icon}/></span><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></div></div></section>
}

function DestinationCard({item,favorites,toggleFavorite,setSelectedDestination}){
  return <article className="destination-card"><div className="card-image"><img src={item.image} alt={item.name}/><button className={`heart-button ${favorites.includes(item.name)?'active':''}`} onClick={()=>toggleFavorite(item.name)} aria-label={`Save ${item.name}`}><Icon name="heart" size={18}/></button></div><div className="card-body"><div className="card-location"><Icon name="pin" size={15}/>{item.location}</div><h3>{item.name}</h3><p>{item.description}</p><div className="card-footer"><div><small>Best season</small><strong>{item.season}</strong></div><button onClick={()=>setSelectedDestination(item)}>Explore <Icon name="arrow" size={15}/></button></div></div></article>
}

function Explore({filtered,query,setQuery,filters,setFilters,favorites,toggleFavorite,setSelectedDestination,origin,setOrigin,destination,setDestination,travelDate,setTravelDate,searchRoute,setRouteSearched}){
  const [page,setPage]=useState(0)
  const pageSize=12
  const pageCount=Math.ceil(filtered.length/pageSize)
  const pageResults=filtered.slice(page*pageSize,(page+1)*pageSize)
  const regions=indiaStatesDistricts.map(({state})=>state).sort((a,b)=>a.localeCompare(b))
  return <main className="inner-page"><section className="page-hero compact"><div><span className="eyebrow">Find your next story</span><h1>Explore destinations</h1></div></section><div className="container content-section">
    <datalist id="india-cities-explore">{destinations.map(item=><option key={`${item.name}-${destinationRegion(item)}`} value={destinationInputValue(item)}/>)}</datalist>
    <form className="explore-route-search" onSubmit={event=>{event.preventDefault();searchRoute()}}>
      <label><span className="bubble-font">From</span><div><Icon name="pin" size={16}/><input list="india-cities-explore" value={origin} onChange={event=>{setOrigin(event.target.value);setRouteSearched(false)}} placeholder="Starting city" required/></div></label>
      <label><span className="bubble-font">To / Destination</span><div><Icon name="pin" size={16}/><input list="india-cities-explore" value={destination} onChange={event=>{setDestination(event.target.value);setRouteSearched(false)}} placeholder="Where are you going?" required/></div></label>
      <label>Travel date<div><Icon name="calendar" size={16}/><input type="date" value={travelDate} onChange={event=>setTravelDate(event.target.value)} required/></div></label>
      <button className="primary-button" type="submit"><Icon name="search" size={18}/> Find trips</button>
    </form>
    <div className="filter-bar">
      <label><Icon name="search" size={17}/><input value={query} onChange={event=>{setQuery(event.target.value);setPage(0)}} list="india-cities-explore" placeholder="Search Indian cities and districts"/></label>
      <select aria-label="Filter by travel type" value={filters.type} onChange={event=>{setFilters({...filters,type:event.target.value});setPage(0)}}><option>All</option><option>Beach</option><option>Mountain</option><option>Nature</option><option>Heritage</option><option>Pilgrimage</option><option>City</option><option>District</option></select>
      <select aria-label="Filter by budget" value={filters.budget} onChange={event=>{setFilters({...filters,budget:event.target.value});setPage(0)}}><option>All</option><option>Low</option><option>Medium</option><option>High</option></select>
      <select aria-label="Filter by state or union territory" value={filters.region} onChange={event=>{setFilters({...filters,region:event.target.value});setPage(0)}}><option>All states &amp; UTs</option>{regions.map(name=><option key={name}>{name}</option>)}</select>
    </div>
    <div className="availability-heading"><div><span className="section-kicker">India travel directory</span><h2>{filters.region==='All states & UTs'?'Cities, districts & places':filters.region}</h2></div><span className="demo-label">{filtered.length} places</span></div>
    {pageResults.length?<div className="destination-grid">{pageResults.map(item=><DestinationCard key={`${item.name}-${destinationRegion(item)}`} item={item} favorites={favorites} toggleFavorite={toggleFavorite} setSelectedDestination={setSelectedDestination}/>)}</div>:<div className="empty-state">No destinations match your filters.</div>}
    {pageCount>1&&<nav className="nearby-pagination" aria-label="Destination pages"><button disabled={page===0} onClick={()=>setPage(value=>Math.max(0,value-1))}>Previous</button><span>Showing {page*pageSize+1}–{Math.min((page+1)*pageSize,filtered.length)} of {filtered.length}</span><button disabled={page+1>=pageCount} onClick={()=>setPage(value=>Math.min(pageCount-1,value+1))}>Next</button></nav>}
  </div></main>
}

function Transport({openBooking,notify,origin,destination,travellers,setOrigin,setDestination,setTravellers,routeSearched,setRouteSearched,inventory}){
  const [mode,setMode]=useState('Flight')
  const [seatType,setSeatType]=useState('')
  const [flightError,setFlightError]=useState('')
  const [from,setFrom]=useState(origin)
  const [to,setTo]=useState(destination)
  const [passengers,setPassengers]=useState(travellers)
  const [searched,setSearched]=useState(routeSearched&&Boolean(origin&&destination))
  const [showRouteSearch,setShowRouteSearch]=useState(!routeSearched)

  const availability={
    Bus:[
      {name:'VJ Travels Royal',detail:'Tourist bus · AC · 12 seats left',time:'21:30 – 05:45',duration:'8h 15m',price:1450,available:12},
      {name:'Orange Tours Sleeper',detail:'Sleeper bus · AC · 7 berths left',time:'22:15 – 06:30',duration:'8h 15m',price:1180,available:7},
      {name:'SRS Volvo Seater',detail:'Seater bus · Volvo AC · 18 seats left',time:'23:00 – 07:10',duration:'8h 10m',price:1690,available:18},
      {name:'CityLink Comfort',detail:'Sleeper/seater bus · AC · 10 seats left',time:'20:45 – 05:15',duration:'8h 30m',price:1320,available:10},
    ],
    Train:[
      {name:'12701 Hyderabad Express',detail:'Sleeper / 3A / 2A available',time:'18:40 – 06:20',duration:'11h 40m',price:890,available:24,compartments:defaultTrainCompartments},
      {name:'17013 Rajdhani Link',detail:'Confirmed 3A · WL 4 2A',time:'20:10 – 08:05',duration:'11h 55m',price:1540,available:9,compartments:[{class:'AC 3 Tier (3A)',coach:'B1',layout:'3a'},{class:'AC 2 Tier (2A)',coach:'A1',layout:'2a'}]},
      {name:'12739 Garib Rath',detail:'3A seats available',time:'22:35 – 09:15',duration:'10h 40m',price:720,available:16,compartments:[{class:'AC 3 Tier (3A)',coach:'B2',layout:'3a'}]},
    ],
    Flight:[
      {name:'Air India AI 952',detail:'Economy · 9 seats left',time:'07:10 – 08:35',duration:'1h 25m',price:4890,available:9},
      {name:'IndiGo 6E 661',detail:'Economy · 14 seats left',time:'12:40 – 14:05',duration:'1h 25m',price:4280,available:14},
      {name:'Vistara UK 890',detail:'Premium economy · 6 seats left',time:'18:15 – 19:45',duration:'1h 30m',price:5760,available:6},
    ],
  }
  const fromAirport=mode==='Flight'?findInternationalAirport(from):null
  const toAirport=mode==='Flight'?findInternationalAirport(to):null
  const inventoryOrigin=mode==='Flight'?fromAirport?.city:from
  const inventoryDestination=mode==='Flight'?toAirport?.city:to
  const exactInventory=inventory.filter(item=>item.type===mode&&item.origin?.trim().toLowerCase()===inventoryOrigin?.trim().toLowerCase()&&item.destination?.trim().toLowerCase()===inventoryDestination?.trim().toLowerCase())
  const results=exactInventory.length?exactInventory.map(item=>({name:item.name,detail:`${item.available} seats available${item.schedule?` · ${item.schedule}`:''}`,time:item.schedule||'Schedule not listed',duration:'See operator',price:Number(item.price),available:Number(item.available)})):availability[mode]

  const search=(event)=>{
    event.preventDefault()
    if(mode==='Flight'&&(!findInternationalAirport(from)||!findInternationalAirport(to))){
      setFlightError('Choose both airports from the international-airport suggestions.')
      return
    }
    setFlightError('')
    setOrigin(from)
    setDestination(to)
    setTravellers(passengers)
    setRouteSearched(true)
    setSearched(true)
    setShowRouteSearch(false)
    notify(`Showing ${mode.toLowerCase()} availability`)
  }

  return <main className="inner-page">
    <section className="page-hero compact"><div><span className="eyebrow">Book your journey</span><h1>Buses, trains & flights</h1></div></section>
    <div className="container content-section">
      <div className="transport-tabs">{['Bus','Train','Flight'].map(item=><button className={mode===item?'active':''} key={item} onClick={()=>{setMode(item);setSearched(false);setShowRouteSearch(true);setRouteSearched(false);setFlightError('')}}>{item==='Bus'?'🚌':item==='Train'?'🚆':'✈️'} {item}</button>)}</div>
      {(!searched||showRouteSearch)&&<form className="transport-search" onSubmit={search}>
        <label><span className="bubble-font">{mode==='Flight'?'Departure airport':'Leaving from'}</span><div><Icon name="pin" size={16}/><input list={mode==='Flight'?'international-airports':'india-cities-explore'} value={from} onChange={e=>{setFrom(e.target.value);setOrigin(e.target.value);setSearched(false);setRouteSearched(false);setFlightError('')}} required placeholder={mode==='Flight'?'Select an international airport':'City or district'}/></div></label>
        <label><span className="bubble-font">{mode==='Flight'?'Arrival airport':'Going to'}</span><div><Icon name="pin" size={16}/><input list={mode==='Flight'?'international-airports':'india-cities-explore'} value={to} onChange={e=>{setTo(e.target.value);setDestination(e.target.value);setSearched(false);setRouteSearched(false);setFlightError('')}} required placeholder={mode==='Flight'?'Select an international airport':'City or district'}/></div></label>
        <label>Travellers<div><Icon name="users" size={16}/><select value={passengers} onChange={e=>{setPassengers(e.target.value);setTravellers(e.target.value);setSearched(false);setRouteSearched(false)}}>{[1,2,3,4,5,6].map(count=><option key={count} value={String(count)}>{count}</option>)}</select></div></label>
        <button className="primary-button" type="submit">Check availability</button>
      </form>}
      {flightError&&<p className="form-error" role="alert">{flightError}</p>}
      {searched&&!showRouteSearch&&<button className="route-edit-button" type="button" onClick={()=>setShowRouteSearch(true)}>Edit search details</button>}
      <datalist id="india-cities-explore">{destinations.map(item=><option key={`${item.name}-${destinationRegion(item)}`} value={destinationInputValue(item)}/>)}</datalist>
      <datalist id="international-airports">{internationalAirports.map(airport=><option key={airport.code} value={airportValue(airport)} label={airport.name}/>)}</datalist>
      {mode==='Flight'&&<p className="airport-note">Flight searches are limited to major Indian international airports. These fares are demonstration listings, not live schedules.</p>}
      {searched&&!showRouteSearch&&<div className="transport-route-summary" aria-label="Selected route">
        <div><small className="bubble-font">From</small><strong>{from}</strong></div>
        <Icon name="arrow" size={18}/>
        <div><small className="bubble-font">To / Destination</small><strong>{to}</strong></div>
      </div>}
      {mode==='Flight'&&<section className="flight-seat-options" aria-labelledby="flight-seat-heading">
        <div className="flight-seat-heading"><div><span className="section-kicker">Make the flight yours</span><h2 id="flight-seat-heading">Optional seat preference</h2></div><span className="demo-label">Choose cabin class after selecting a flight</span></div>
        <div className="flight-seat-grid"><button type="button" className={!seatType?'active':''} aria-pressed={!seatType} onClick={()=>setSeatType('')}>No preference</button>{flightSeatOptions.map(option=><button type="button" className={seatType===option?'active':''} aria-pressed={seatType===option} key={option} onClick={()=>setSeatType(option)}>{option}</button>)}</div>
        <aside className="seat-watch-note"><strong>Seats to watch out for</strong><span>Seats near galleys or toilets can be noisier, and some exit-row seats have restrictions. Check the airline's aircraft seat map before purchase.</span></aside>
      </section>}
      <div className="availability-heading">
        <div><span className="section-kicker">{searched?'Available now':'Search to see fares'}</span><h2>{searched?'Choose your journey':'Enter your route and traveller count'}</h2></div>
        {searched&&<span className="demo-label">{exactInventory.length?'Admin-listed inventory':'Sample demo availability'}</span>}
      </div>
      {searched?<div className="transport-list">
        {results.map(item=><article key={item.name}>
          <div className="transport-icon">{mode==='Bus'?'🚌':mode==='Train'?'🚆':'✈️'}</div>
          <div className="transport-info"><h3>{item.name}</h3><p>{item.detail}</p></div>
          <div className="transport-time"><strong>{item.time}</strong><span>{item.duration}</span></div>
          <div className="transport-price"><small>Ticket per traveller</small><strong>{money(item.price)}</strong></div>
          <button onClick={()=>openBooking({name:item.name,location:`${from} to ${to}`,price:item.price,kind:`${mode} booking`,quantity:passengers,availableSeats:item.available,seatType:mode==='Flight'?seatType:undefined,compartments:mode==='Train'?item.compartments:undefined})}>Book tickets</button>
        </article>)}
      </div>:<div className="empty-state fare-gate">Ticket prices and availability appear after you enter a route and traveller count above.</div>}
      {searched&&<p className="provider-note">Live prices and seat counts require a configured bus, rail or airline integration. Sample entries are not live inventory.</p>}
    </div>
  </main>
}

function Nearby({initialLocation=''}){
  const [location,setLocation]=useState(initialLocation)
  const [category,setCategory]=useState('All places')
  const [places,setPlaces]=useState([])
  const [loading,setLoading]=useState(false)
  const [searchNotice,setSearchNotice]=useState('')
  const [fallbackUrl,setFallbackUrl]=useState('')
  const [page,setPage]=useState(0)
  const initialSearchRef=useRef('')
  const categories=['All places','Tourist attractions','Restaurants','Hotels','Hospitals','Transport','Shopping']
  const loadNearby=useCallback(async(lat,lon,label)=>{
    setLoading(true);setSearchNotice('');setFallbackUrl('');setPlaces([]);setPage(0);setLocation(label)
    try{
      const query=`[out:json][timeout:12];(nwr(around:5000,${lat},${lon})[tourism][name];nwr(around:5000,${lat},${lon})[historic][name];nwr(around:5000,${lat},${lon})[amenity~"restaurant|cafe|fast_food|bar|pub|hospital|clinic|doctors|pharmacy|school|place_of_worship|bus_station|ferry_terminal|taxi"][name];nwr(around:5000,${lat},${lon})[shop][name];nwr(around:5000,${lat},${lon})[leisure~"park|garden|sports_centre|stadium|nature_reserve"][name];nwr(around:5000,${lat},${lon})[public_transport][name];);out center tags 100;`
      let data
      let lastError
      for(const endpoint of ['https://overpass.openstreetmap.fr/api/interpreter','https://overpass-api.de/api/interpreter']){
        const controller=new AbortController()
        const timeout=window.setTimeout(()=>controller.abort(),15000)
        try{
          const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:`data=${encodeURIComponent(query)}`,signal:controller.signal})
          if(!response.ok)throw new Error(`Nearby search failed (${response.status}).`)
          data=await response.json()
          break
        }catch(searchError){
          lastError=searchError
        }finally{
          window.clearTimeout(timeout)
        }
      }
      if(!data)throw lastError?.name==='AbortError'?new Error('Nearby search timed out. Please try again.'):lastError||new Error('Nearby places could not be loaded. Please try again.')
      const found=data.elements.map(element=>{
        const tags=element.tags||{}
        const point=element.center||element
        const name=tags.name||tags['name:en']
        if(!name||point.lat==null||point.lon==null)return null
        const amenity=tags.amenity||''
        const placeCategory=tags.shop?'Shopping':/restaurant|cafe|fast_food|bar|pub/.test(amenity)?'Restaurants':/hotel|motel|guest_house|hostel|apartment/.test(tags.tourism||'')?'Hotels':/hospital|clinic|doctors|pharmacy/.test(amenity)?'Hospitals':/bus_station|ferry_terminal|taxi|train_station/.test(amenity)||tags.public_transport?'Transport':'Tourist attractions'
        const detail=[amenity||tags.tourism||tags.historic||tags.leisure||tags.shop||tags.public_transport,tags['addr:street'],tags['addr:city']].filter(Boolean).join(' · ')
        return {id:`${element.type}-${element.id}`,name,category:placeCategory,detail:detail||'OpenStreetMap place',lat:point.lat,lon:point.lon,distance:distanceInKm(lat,lon,point.lat,point.lon)}
      }).filter(Boolean).sort((a,b)=>a.distance-b.distance)
      setPlaces(found)
      if(!found.length){
        setSearchNotice('No named places were found within 5 km. You can still explore this area on the map.')
        setFallbackUrl(`https://www.google.com/maps/search/places+near+${encodeURIComponent(label)}`)
      }
    }catch{
      setSearchNotice('Live nearby results are temporarily unavailable. You can still explore this area on the map.')
      setFallbackUrl(`https://www.google.com/maps/search/places+near+${encodeURIComponent(label)}`)
    }finally{
      setLoading(false)
    }
  },[])
  const find=useCallback(async(searchValue=location)=>{
    const searchLocation=searchValue.trim()
    if(!searchLocation){setSearchNotice('Enter a city or area to find nearby places.');setFallbackUrl('');return}
    setLocation(searchLocation)
    setLoading(true);setSearchNotice('');setFallbackUrl('');setPlaces([]);setPage(0)
    const controller=new AbortController()
    const timeout=window.setTimeout(()=>controller.abort(),15000)
    try{
      const query=encodeURIComponent(searchLocation.toLowerCase().includes('india')?searchLocation:`${searchLocation}, India`)
      const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${query}`,{headers:{'Accept-Language':'en'},signal:controller.signal})
      if(!response.ok)throw new Error(`Location search failed (${response.status}).`)
      const matches=await response.json()
      if(!matches.length){
        setSearchNotice('We couldn’t find that location. Try a nearby city or area, or browse the map.')
        setFallbackUrl(`https://www.google.com/maps/search/places+near+${encodeURIComponent(searchLocation)}`)
        setLoading(false)
        return
      }
      await loadNearby(Number(matches[0].lat),Number(matches[0].lon),matches[0].display_name)
    }catch{
      setSearchNotice('Live location search is temporarily unavailable. You can still explore this area on the map.')
      setFallbackUrl(`https://www.google.com/maps/search/places+near+${encodeURIComponent(searchLocation)}`)
      setLoading(false)
    }finally{
      window.clearTimeout(timeout)
    }
  },[location,loadNearby])
  useEffect(()=>{
    if(initialLocation&&initialSearchRef.current!==initialLocation){
      initialSearchRef.current=initialLocation
      void find(initialLocation)
    }
  },[initialLocation,find])
  const useGPS=()=>{
    if(!navigator.geolocation){
      setSearchNotice('Location services are not available in this browser. Enter a city or area instead.')
      return
    }
    setLoading(true);setSearchNotice('');setFallbackUrl('')
    navigator.geolocation.getCurrentPosition(
      position=>loadNearby(position.coords.latitude,position.coords.longitude,'Your current location'),
      ()=>{setLoading(false);setSearchNotice('Could not access your current location. Enter a city or area instead.')},
      {enableHighAccuracy:true,timeout:15000}
    )
  }
  const visiblePlaces=places.filter(place=>category==='All places'||place.category===category)
  const pageSize=30
  const pageCount=Math.ceil(visiblePlaces.length/pageSize)
  const paginatedPlaces=visiblePlaces.slice(page*pageSize,(page+1)*pageSize)
  const localSteps=[
    ['1','Share your location','Enter a destination or allow GPS access so nearby places can be ordered by distance.'],
    ['2','Choose a category','Filter nearby attractions, food, hotels, hospitals, transport or shopping.'],
    ['3','Check visit details','Open the map link to verify the address, opening times and local travel details.'],
    ['4','Plan the route','Use directions and add the stop to your day-wise itinerary.'],
    ['5','Stay informed','Confirm local timings, weather, accessibility and safety alerts before departure.'],
  ]
  return <main className="inner-page">
    <section className="page-hero compact"><div><span className="eyebrow">Around you</span><h1>Nearby Places</h1></div></section>
    <div className="container content-section">
      {initialLocation&&<p className="nearby-destination-note">Nearby places within 5 km of {location||initialLocation}. Filter by category or search another area below.</p>}
      <form className="nearby-toolbar" onSubmit={event=>{event.preventDefault();void find()}}>
        <label><Icon name="pin" size={18}/><input aria-label="City or area" value={location} onChange={e=>setLocation(e.target.value)} list="nearby-india-locations" placeholder="Enter city or district"/></label>
        <button type="button" onClick={useGPS} disabled={loading}>Use my location</button>
        <button type="submit" className="primary-button" disabled={loading}>{loading?'Searching…':'Search nearby'}</button>
      </form>
      <datalist id="nearby-india-locations">{destinations.map(item=><option key={`${item.name}-${destinationRegion(item)}`} value={`${destinationInputValue(item)}, India`}/>)}</datalist>
      <div className="category-tabs">{categories.map(item=><button className={category===item?'active':''} key={item} onClick={()=>{setCategory(item);setPage(0)}}>{item}</button>)}</div>
      <div className="nearby-results-heading"><strong aria-live="polite">{loading?'Finding nearby places…':fallbackUrl?'Browse places near your location':`${visiblePlaces.length} places found within 5 km`}</strong><span>OpenStreetMap data; coverage varies · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© contributors</a></span></div>
      {searchNotice&&<div className="nearby-notice" role="status">{searchNotice}{fallbackUrl&&<> <a href={fallbackUrl} target="_blank" rel="noreferrer">Open all nearby places on Google Maps</a></>}</div>}
      <div className="nearby-layout"><div className="map-placeholder"><div className="map-grid"></div><span><Icon name="pin" size={18}/> Nearby search</span><p>Search a place or share your location. Results cover a 5 km radius.</p></div><div className="place-list">{paginatedPlaces.map(place=><article key={place.id}><div className="place-icon"><Icon name="pin"/></div><div><h3>{place.name}</h3><p>{place.detail} · {place.category}</p></div><strong>{place.distance<1?`${Math.round(place.distance*1000)} m`:`${place.distance.toFixed(1)} km`}</strong><a href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=17/${place.lat}/${place.lon}`} target="_blank" rel="noreferrer">Map</a></article>)}{fallbackUrl&&['Tourist attractions','Restaurants','Hotels','Hospitals','Transport','Shopping'].map(item=><article key={item}><div className="place-icon"><Icon name="pin"/></div><div><h3>{item} near {location}</h3><p>Browse live local results on Google Maps</p></div><a href={`https://www.google.com/maps/search/${encodeURIComponent(`${item} near ${location}`)}`} target="_blank" rel="noreferrer">Open map</a></article>)}{!loading&&!fallbackUrl&&!paginatedPlaces.length&&<div className="nearby-empty">Search a city or area to see nearby attractions and services.</div>}</div></div>
      {pageCount>1&&<nav className="nearby-pagination" aria-label="Nearby places pages"><button disabled={page===0} onClick={()=>setPage(value=>Math.max(0,value-1))}>Previous</button><span>Showing {page*pageSize+1}–{Math.min((page+1)*pageSize,visiblePlaces.length)} of {visiblePlaces.length}</span><button disabled={page+1>=pageCount} onClick={()=>setPage(value=>Math.min(pageCount-1,value+1))}>Next</button></nav>}
      <section className="local-guide">
        <div className="local-guide-heading"><span className="section-kicker">Step-by-step local guide</span><h2>Explore nearby areas confidently</h2></div>
        <div className="local-steps">{localSteps.map(([number,title,text])=><article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
      </section>
    </div>
  </main>
}

function Guidelines({checklist,setChecklist,notify}){
  const tasks=['Check documents and permits','Book train, flight or bus','Reserve accommodation','Prepare weather essentials','Save emergency contacts']
  const toggle=(index)=>setChecklist(current=>current.map((value,i)=>i===index?!value:value))
  const completed=checklist.filter(Boolean).length
  return <main className="inner-page"><section className="page-hero compact"><div><span className="eyebrow">Travel with confidence</span><h1>Smart Travel Guidelines</h1></div></section><div className="container content-section"><div className="guidelines-layout page-guidelines"><div><span className="section-kicker">Before travelling</span><h2>Prepare for every step</h2><p>Keep your documents, transport, accommodation and emergency information organised before departure.</p><div className="progress-card"><div><strong>{completed} of {tasks.length} complete</strong><span>{Math.round(completed/tasks.length*100)}%</span></div><progress value={completed} max={tasks.length}/></div></div><div className="checklist">{tasks.map((task,index)=><button key={task} className={checklist[index]?'done':''} onClick={()=>toggle(index)}><span>{checklist[index]?'✓':index+1}</span><strong>{task}</strong></button>)}</div></div><div className="guide-steps"><article><span>A</span><div><h3>Before Travelling</h3><p>Carry valid ID, tickets, hotel details, weather essentials and an approximate budget.</p></div></article><article><span>B</span><div><h3>How to Reach</h3><p>Check the nearest airport, railway station or bus terminal before choosing transport.</p></div></article><article><span>C</span><div><h3>After Reaching</h3><p>Confirm hotel check-in, local transport, parking and nearby services.</p></div></article><article><span>D</span><div><h3>Safety & Return</h3><p>Follow local rules, avoid unsafe night travel and verify your return plans.</p></div></article></div><button className="primary-button guide-download" onClick={()=>notify('PDF guide prepared for download — connect a PDF library for export')}>Download Travel Guide</button></div></main>
}

function Hotels({openBooking,initialLocation='',inventory}){
  const [location,setLocation]=useState(initialLocation)
  const [maxPrice,setMaxPrice]=useState(7000)
  const savedHotels=inventory.filter(item=>item.type==='Hotel')
  const hotelOptions=[
    ...savedHotels.map(item=>({name:item.name,location:item.location,rating:'Admin listed',price:Number(item.price),available:item.available,image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85',adminListed:true})),
    ...hotels,
  ]
  const visible=hotelOptions.filter(h=>h.price<=maxPrice&&(!location||h.location.toLowerCase().includes(location.toLowerCase())))
  const normalizedLocation=location.trim().toLowerCase()
  const requestedPlace=destinations.find(item=>[item.name,`${item.name}, ${destinationRegion(item)}`,item.location].some(value=>value.toLowerCase()===normalizedLocation))
  const stays=visible.length||!requestedPlace?visible:[{
    name:`${requestedPlace.name} Demo Stay`,
    location:`${requestedPlace.name}, ${destinationRegion(requestedPlace)}, India`,
    rating:'Demo',
    price:3900,
    available:4,
    image:hotels[0].image,
    demoListing:true,
  }]
  return <main className="inner-page">
    <section className="page-hero compact"><div><span className="eyebrow">Stay comfortably</span><h1>Hotels & Stays</h1></div></section>
    <div className="container content-section">
      <div className="hotel-filters">
        <label><Icon name="pin" size={17}/><input aria-label="City, district or state" value={location} onChange={event=>setLocation(event.target.value)} list="hotel-cities" placeholder="Choose a city or district"/></label>
        <datalist id="hotel-cities">{destinations.map(item=><option key={`${item.name}-${destinationRegion(item)}`} value={destinationInputValue(item)}/>)}</datalist>
        <label>Maximum price <strong>₹{maxPrice.toLocaleString('en-IN')}</strong><input type="range" min="3000" max="7000" step="200" value={maxPrice} onChange={event=>setMaxPrice(Number(event.target.value))}/></label>
      </div>
      <div className="availability-heading"><div><span className="section-kicker">Available stays</span><h2>{location||'Popular destinations'}</h2></div><span className="demo-label">{stays.length} hotels available</span></div>
      <div className="hotel-grid">{stays.length?stays.map((hotel,index)=><article className="hotel-card" key={`${hotel.name}-${index}`}>
        <div className="hotel-image"><img src={hotel.image} alt={hotel.name}/><span>{hotel.available?`${hotel.available} rooms available`:hotel.price>6000?'Only 3 rooms left':hotel.price>5000?'Only 4 rooms left':'Only 6 rooms left'}</span></div>
        <div><div className="rating">★ {hotel.rating} · {hotel.adminListed?'Admin listed':hotel.demoListing?'Sample demo stay':'Sample listing'}</div><h3>{hotel.name}</h3><p><Icon name="pin" size={14}/>{hotel.location}</p>
          <div className="package-footer"><div><small>Per night</small><strong>{money(hotel.price)}</strong></div><button onClick={()=>openBooking({...hotel,kind:'Hotel',pricePerNight:hotel.price,availableSeats:hotel.available||4})}>Select Rooms</button></div>
        </div>
      </article>):<div className="empty-state">No sample hotels match this city and budget.</div>}</div>
      <p className="provider-note">Availability and rates are demo listings. Confirm directly with the hotel before travel; no payment is collected here.</p>
    </div>
  </main>
}

function Dashboard({user,bookings,favorites,navigate,logout,setAuthOpen}){
  if(!user)return <main className="inner-page dashboard-page"><div className="container dashboard-empty"><span className="modal-mark"><Icon name="users" size={26}/></span><h1>Sign in to view My Trips</h1><p>Manage bookings, saved destinations and travel checklists.</p><button className="primary-button" onClick={()=>setAuthOpen(true)}>Login / Register</button></div></main>
  return <main className="inner-page"><section className="dashboard-banner"><div className="container"><div><span className="eyebrow">My TravelGo</span><h1>Welcome, {user.name}</h1><p>Plan, save and manage every part of your journey.</p></div><button onClick={logout}>Logout</button></div></section><div className="container dashboard-grid"><aside><div className="profile-card"><span>{user.name?.[0]||'U'}</span><h3>{user.name}</h3><p>{user.contact||user.email}</p></div></aside><div className="dashboard-main"><h2>My demo bookings</h2>{bookings.length?<div className="booking-list">{bookings.map(b=><article key={b.id}><div><small>{b.id} · {b.kind}</small><h3>{b.name}</h3><p>{b.date} · {b.passengerName}{b.passengerAge?` (${b.passengerAge})`:''} · {b.rooms?`${b.rooms} room(s)`:`${b.seats||b.travellers} seat(s)`}{b.totalAmount?` · Total ${money(b.totalAmount)}`:''}</p></div><span>{b.status}</span></article>)}</div>:<div className="empty-state">No saved bookings yet. Explore destinations, transport or hotels to create a demo booking.</div>}<div className="dashboard-cards"><article><span className="heart-count">{favorites.length}</span><h3>Saved destinations</h3><button onClick={()=>navigate('explore')}>View saved places</button></article><article><Icon name="guide" size={28}/><h3>Travel checklist</h3><button onClick={()=>navigate('guidelines')}>Continue planning</button></article></div></div></div></main>
}

function AdminPortal(){
  const [authenticated,setAuthenticated]=useState(false)
  const [checkingSession,setCheckingSession]=useState(true)
  const [submitting,setSubmitting]=useState(false)
  const [items,setItems]=useState([])
  const [type,setType]=useState('Bus')
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')

  useEffect(()=>{
    let active=true
    apiRequest('/api/auth/session')
      .then(async({user})=>{
        if(user?.role!=='admin')return
        const {items:adminItems}=await apiRequest('/api/admin/inventory')
        if(active){setItems(adminItems);setAuthenticated(true)}
      })
      .catch(loadError=>{if(active)setError(loadError.message||'Could not verify the administrator session.')})
      .finally(()=>{if(active)setCheckingSession(false)})
    return ()=>{active=false}
  },[])

  const authenticate=async event=>{
    event.preventDefault()
    const form=new FormData(event.currentTarget)
    const email=String(form.get('email')||'').trim()
    const password=String(form.get('password')||'')
    setSubmitting(true);setError('')
    try{
      await apiRequest('/api/admin/login',{method:'POST',body:{email,password}})
      const {items:adminItems}=await apiRequest('/api/admin/inventory')
      setItems(adminItems);setAuthenticated(true);setMessage('')
    }catch(authError){
      setError(authError.message||'Administrator sign-in failed.')
    }finally{
      setSubmitting(false)
    }
  }

  const addInventory=async event=>{
    event.preventDefault()
    const formElement=event.currentTarget
    const form=new FormData(event.currentTarget)
    const item={
      type,
      name:String(form.get('name')).trim(),
      origin:type==='Hotel'?'':String(form.get('origin')||'').trim(),
      destination:type==='Hotel'?'':String(form.get('destination')||'').trim(),
      location:type==='Hotel'?String(form.get('location')||'').trim():'',
      price:Number(form.get('price')),
      available:Number(form.get('available')),
      schedule:String(form.get('schedule')||'').trim(),
    }
    try{
      const {item:savedItem}=await apiRequest('/api/admin/inventory',{method:'POST',body:item})
      setItems(current=>[savedItem,...current]);setMessage(`${type} listing added.`);setError('')
      formElement.reset()
    }catch(saveError){
      setError(saveError.message||'Could not save the listing.')
    }
  }

  const removeInventory=async id=>{
    try{
      await apiRequest(`/api/admin/inventory/${encodeURIComponent(id)}`,{method:'DELETE'})
      setItems(current=>current.filter(item=>item.id!==id));setMessage('Listing removed.');setError('')
    }catch(saveError){
      setError(saveError.message||'Could not remove the listing.')
    }
  }

  const logout=async()=>{
    try{
      await apiRequest('/api/auth/logout',{method:'POST'})
      setAuthenticated(false);setItems([]);setMessage('');setError('')
    }catch(logoutError){
      setError(logoutError.message||'Could not end the administrator session.')
    }
  }
  if(checkingSession)return <main className="admin-auth-page"><section className="admin-auth-card"><p>Checking administrator session…</p></section></main>
  if(!authenticated)return <main className="admin-auth-page">
    <header className="admin-portal-header"><a href="/">← TravelGo</a><span>Administrator portal</span></header>
    <section className="admin-auth-card">
      <span className="section-kicker">Restricted access</span>
      <h1>Administrator login</h1>
      <p>Sign in with the administrator email and password configured in Render.</p>
      <form className="admin-auth-form" onSubmit={authenticate}>
        <label>Administrator email<input name="email" type="email" required autoComplete="username"/></label>
        <label>Password<input name="password" type="password" required minLength="12" maxLength="72" autoComplete="current-password"/></label>
        <button className="primary-button" type="submit" disabled={submitting}>{submitting?'Signing in…':'Login'}</button>
      </form>
      {message&&<p className="admin-notice" role="status">{message}</p>}
      {error&&<p className="admin-error" role="alert">{error}</p>}
      <p className="admin-security-note">Administrator credentials are checked by the server and are never saved in this browser. Configure ADMIN_EMAIL and ADMIN_PASSWORD in the Render service settings.</p>
    </section>
  </main>

  return <main className="admin-portal">
    <header className="admin-portal-header"><a href="/">← TravelGo</a><div><span>Admin inventory</span><button onClick={logout}>Log out</button></div></header>
    <section className="admin-portal-hero"><span className="section-kicker">TravelGo management</span><h1>Transport & stays</h1><p>Add or remove listings shown to travellers after they search a route.</p></section>
    <div className="admin-portal-content">
      <section className="admin-inventory-panel">
        <h2>Add a listing</h2>
        <form className="admin-record-form" onSubmit={addInventory}>
          <label>Listing type<select value={type} onChange={event=>setType(event.target.value)}>{['Bus','Train','Flight','Hotel'].map(option=><option key={option}>{option}</option>)}</select></label>
          <label>{type==='Hotel'?'Hotel name':'Operator / service name'}<input name="name" required minLength="2" placeholder={type==='Hotel'?'e.g. City Central Hotel':'e.g. Express Travels'}/></label>
          {type==='Hotel'?<label>City / location<input name="location" required placeholder="e.g. Jaipur, Rajasthan"/></label>:<><label>From<input name="origin" required placeholder="Starting city"/></label><label>To<input name="destination" required placeholder="Destination city"/></label></>}
          <label>{type==='Hotel'?'Room rate per night (₹)':'Fare per traveller (₹)'}<input name="price" type="number" min="1" step="1" required/></label>
          <label>{type==='Hotel'?'Rooms available':'Seats available'}<input name="available" type="number" min="1" required/></label>
          <label>{type==='Hotel'?'Check-in / stay details':'Departure / schedule'}<input name="schedule" placeholder="Optional"/></label>
          <button type="submit" className="primary-button">Add {type}</button>
        </form>
      </section>
      <section className="admin-inventory-panel">
        <div className="admin-list-heading"><div><h2>Saved listings</h2><p>{items.length} listing(s) in this browser</p></div></div>
        {message&&<p className="admin-notice" role="status">{message}</p>}
        {error&&<p className="admin-error" role="alert">{error}</p>}
        {items.length?<div className="admin-inventory-list">{items.map(item=><article key={item.id}><div><span className="admin-item-type">{item.type}</span><h3>{item.name}</h3><p>{item.type==='Hotel'?item.location:`${item.origin} → ${item.destination}`}</p></div><div><strong>{money(item.price)}</strong><small>{item.available} {item.type==='Hotel'?'rooms':'seats'}</small></div><button onClick={()=>removeInventory(item.id)} aria-label={`Remove ${item.name}`}>Remove</button></article>)}</div>:<div className="empty-state">No listings yet. Add buses, trains, flights or hotels using the form.</div>}
      </section>
    </div>
  </main>
}

function Testimonials(){
  return <section className="testimonials section"><div className="container"><div className="testimonial-heading"><span className="section-kicker">Traveller stories</span><h2>Loved by explorers</h2></div><div className="testimonial-grid">{[['“TravelGo made our family trip effortless. Every detail was clearly organised.”','Priya Sharma','Mumbai'],['“The destination guidance was incredibly useful. We felt prepared throughout the journey.”','Arjun Rao','Bengaluru'],['“Beautiful places, simple booking and excellent recommendations. Already planning my next trip.”','Sneha Kapoor','Delhi']].map(([quote,name,city])=><article key={name}><div className="stars">★★★★★</div><p>{quote}</p><div><span>{name.charAt(0)}</span><div><strong>{name}</strong><small>{city}</small></div></div></article>)}</div></div></section>
}

function Footer({navigate,notify}){
  return <footer><div className="container footer-grid"><div className="footer-brand"><Brand onClick={()=>navigate('home')}/></div><div><h3>Explore</h3><button onClick={()=>navigate('explore')}>Destinations</button><button onClick={()=>navigate('hotels')}>Hotels</button><button onClick={()=>navigate('guidelines')}>Travel Guide</button></div><div><h3>Company</h3><button onClick={()=>navigate('nearby')}>Nearby Places</button><button onClick={()=>notify('Contact: hello@travelgo.in')}>Contact</button><a href="/admin">Admin</a></div><div className="newsletter"><h3>Travel inspiration</h3><p>Get new destination ideas in your inbox.</p><form onSubmit={e=>{e.preventDefault();notify('You are subscribed!')}}><input type="email" required placeholder="Your email address"/><button aria-label="Subscribe"><Icon name="arrow" size={18}/></button></form></div></div><div className="container footer-bottom"><span>© 2026 TravelGo. All rights reserved.</span><span>Made for memorable journeys</span></div></footer>
}

function CompactFooter({navigate}){
  return <footer className="compact-footer"><div className="container"><Brand onClick={()=>navigate('home')}/></div></footer>
}

