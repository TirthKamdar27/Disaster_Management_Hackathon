// Major cities across all Indian states and union territories
export const indianCities = [
  // Metro Cities
  { name: 'Mumbai', state: 'Maharashtra', coords: [19.0760, 72.8777], population: 12442373, riskLevel: 'high' },
  { name: 'Delhi', state: 'Delhi', coords: [28.6139, 77.2090], population: 11034555, riskLevel: 'medium' },
  { name: 'Bangalore', state: 'Karnataka', coords: [12.9716, 77.5946], population: 8443675, riskLevel: 'medium' },
  { name: 'Hyderabad', state: 'Telangana', coords: [17.3850, 78.4867], population: 6809970, riskLevel: 'medium' },
  { name: 'Chennai', state: 'Tamil Nadu', coords: [13.0827, 80.2707], population: 4646732, riskLevel: 'high' },
  { name: 'Kolkata', state: 'West Bengal', coords: [22.5726, 88.3639], population: 4496694, riskLevel: 'high' },
  { name: 'Pune', state: 'Maharashtra', coords: [18.5204, 73.8567], population: 3124458, riskLevel: 'medium' },
  { name: 'Ahmedabad', state: 'Gujarat', coords: [23.0225, 72.5714], population: 5633927, riskLevel: 'low' },

  // State Capitals & Major Cities
  { name: 'Jaipur', state: 'Rajasthan', coords: [26.9124, 75.7873], population: 3046163, riskLevel: 'low' },
  { name: 'Lucknow', state: 'Uttar Pradesh', coords: [26.8467, 80.9462], population: 2817105, riskLevel: 'medium' },
  { name: 'Kanpur', state: 'Uttar Pradesh', coords: [26.4499, 80.3319], population: 2767031, riskLevel: 'medium' },
  { name: 'Nagpur', state: 'Maharashtra', coords: [21.1458, 79.0882], population: 2405421, riskLevel: 'medium' },
  { name: 'Indore', state: 'Madhya Pradesh', coords: [22.7196, 75.8577], population: 1994397, riskLevel: 'low' },
  { name: 'Thane', state: 'Maharashtra', coords: [19.2183, 72.9781], population: 1818872, riskLevel: 'high' },
  { name: 'Bhopal', state: 'Madhya Pradesh', coords: [23.2599, 77.4126], population: 1798218, riskLevel: 'low' },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', coords: [17.6868, 83.2185], population: 1730320, riskLevel: 'high' },
  { name: 'Pimpri-Chinchwad', state: 'Maharashtra', coords: [18.6298, 73.7997], population: 1729359, riskLevel: 'medium' },
  { name: 'Patna', state: 'Bihar', coords: [25.5941, 85.1376], population: 1684222, riskLevel: 'high' },
  { name: 'Vadodara', state: 'Gujarat', coords: [22.3072, 73.1812], population: 1666703, riskLevel: 'low' },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', coords: [28.6692, 77.4538], population: 1636068, riskLevel: 'medium' },
  { name: 'Ludhiana', state: 'Punjab', coords: [30.9010, 75.8573], population: 1618879, riskLevel: 'medium' },
  { name: 'Agra', state: 'Uttar Pradesh', coords: [27.1767, 78.0081], population: 1585704, riskLevel: 'medium' },
  { name: 'Nashik', state: 'Maharashtra', coords: [19.9975, 73.7898], population: 1486973, riskLevel: 'medium' },
  { name: 'Faridabad', state: 'Haryana', coords: [28.4089, 77.3178], population: 1404653, riskLevel: 'medium' },
  { name: 'Meerut', state: 'Uttar Pradesh', coords: [28.9845, 77.7064], population: 1309023, riskLevel: 'medium' },
  { name: 'Rajkot', state: 'Gujarat', coords: [22.3039, 70.8022], population: 1286995, riskLevel: 'low' },
  { name: 'Kalyan-Dombivali', state: 'Maharashtra', coords: [19.2403, 73.1305], population: 1246381, riskLevel: 'high' },
  { name: 'Vasai-Virar', state: 'Maharashtra', coords: [19.4912, 72.8054], population: 1221233, riskLevel: 'high' },
  { name: 'Varanasi', state: 'Uttar Pradesh', coords: [25.3176, 82.9739], population: 1201815, riskLevel: 'high' },
  { name: 'Srinagar', state: 'Jammu and Kashmir', coords: [34.0837, 74.7973], population: 1180570, riskLevel: 'high' },
  { name: 'Aurangabad', state: 'Maharashtra', coords: [19.8762, 75.3433], population: 1175116, riskLevel: 'medium' },
  { name: 'Dhanbad', state: 'Jharkhand', coords: [23.7957, 86.4304], population: 1161561, riskLevel: 'medium' },
  { name: 'Amritsar', state: 'Punjab', coords: [31.6340, 74.8723], population: 1132761, riskLevel: 'medium' },
  { name: 'Navi Mumbai', state: 'Maharashtra', coords: [19.0330, 73.0297], population: 1119477, riskLevel: 'high' },
  { name: 'Allahabad', state: 'Uttar Pradesh', coords: [25.4358, 81.8463], population: 1117094, riskLevel: 'high' },
  { name: 'Ranchi', state: 'Jharkhand', coords: [23.3441, 85.3096], population: 1073440, riskLevel: 'medium' },
  { name: 'Howrah', state: 'West Bengal', coords: [22.5958, 88.2636], population: 1072161, riskLevel: 'high' },
  { name: 'Coimbatore', state: 'Tamil Nadu', coords: [11.0168, 76.9558], population: 1061447, riskLevel: 'medium' },
  { name: 'Jabalpur', state: 'Madhya Pradesh', coords: [23.1815, 79.9864], population: 1055525, riskLevel: 'medium' },
  { name: 'Gwalior', state: 'Madhya Pradesh', coords: [26.2183, 78.1828], population: 1054420, riskLevel: 'low' },

  // Coastal Cities (High Flood Risk)
  { name: 'Kochi', state: 'Kerala', coords: [9.9312, 76.2673], population: 677381, riskLevel: 'high' },
  { name: 'Thiruvananthapuram', state: 'Kerala', coords: [8.5241, 76.9366], population: 957730, riskLevel: 'high' },
  { name: 'Mangalore', state: 'Karnataka', coords: [12.9141, 74.8560], population: 623841, riskLevel: 'high' },
  { name: 'Puducherry', state: 'Puducherry', coords: [11.9416, 79.8083], population: 244377, riskLevel: 'high' },
  { name: 'Goa (Panaji)', state: 'Goa', coords: [15.4909, 73.8278], population: 114405, riskLevel: 'high' },

  // River Cities (High Flood Risk)
  { name: 'Haridwar', state: 'Uttarakhand', coords: [29.9457, 78.1642], population: 228832, riskLevel: 'high' },
  { name: 'Rishikesh', state: 'Uttarakhand', coords: [30.0869, 78.2676], population: 102138, riskLevel: 'high' },
  { name: 'Ayodhya', state: 'Uttar Pradesh', coords: [26.7922, 82.1998], population: 55890, riskLevel: 'high' },

  // Northeast Cities
  { name: 'Guwahati', state: 'Assam', coords: [26.1445, 91.7362], population: 963429, riskLevel: 'high' },
  { name: 'Imphal', state: 'Manipur', coords: [24.8170, 93.9368], population: 268243, riskLevel: 'high' },
  { name: 'Shillong', state: 'Meghalaya', coords: [25.5788, 91.8933], population: 143229, riskLevel: 'high' },
  { name: 'Aizawl', state: 'Mizoram', coords: [23.1645, 92.9376], population: 293416, riskLevel: 'high' },
  { name: 'Agartala', state: 'Tripura', coords: [23.8315, 91.2868], population: 400004, riskLevel: 'high' },
  { name: 'Itanagar', state: 'Arunachal Pradesh', coords: [27.0844, 93.6053], population: 59490, riskLevel: 'high' },
  { name: 'Kohima', state: 'Nagaland', coords: [25.6751, 94.1086], population: 99039, riskLevel: 'high' },
  { name: 'Gangtok', state: 'Sikkim', coords: [27.3389, 88.6065], population: 100286, riskLevel: 'high' },

  // Other Important Cities
  { name: 'Chandigarh', state: 'Chandigarh', coords: [30.7333, 76.7794], population: 1055450, riskLevel: 'medium' },
  { name: 'Mysore', state: 'Karnataka', coords: [12.2958, 76.6394], population: 920550, riskLevel: 'medium' },
  { name: 'Bareilly', state: 'Uttar Pradesh', coords: [28.3670, 79.4304], population: 903668, riskLevel: 'medium' },
  { name: 'Aligarh', state: 'Uttar Pradesh', coords: [27.8974, 78.0880], population: 874408, riskLevel: 'medium' },
  { name: 'Moradabad', state: 'Uttar Pradesh', coords: [28.8386, 78.7733], population: 889810, riskLevel: 'medium' },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', coords: [26.7606, 83.3732], population: 673446, riskLevel: 'high' },
  { name: 'Jodhpur', state: 'Rajasthan', coords: [26.2389, 73.0243], population: 1033756, riskLevel: 'low' },
  { name: 'Kota', state: 'Rajasthan', coords: [25.2138, 75.8648], population: 1001365, riskLevel: 'low' },
  { name: 'Gurgaon', state: 'Haryana', coords: [28.4595, 77.0266], population: 876969, riskLevel: 'medium' },
  { name: 'Raipur', state: 'Chhattisgarh', coords: [21.2514, 81.6296], population: 1010087, riskLevel: 'medium' },
  { name: 'Bhubaneswar', state: 'Odisha', coords: [20.2961, 85.8245], population: 837737, riskLevel: 'high' },
  { name: 'Cuttack', state: 'Odisha', coords: [20.4625, 85.8828], population: 606007, riskLevel: 'high' },
  { name: 'Dehradun', state: 'Uttarakhand', coords: [30.3165, 78.0322], population: 578420, riskLevel: 'medium' },
  { name: 'Jammu', state: 'Jammu and Kashmir', coords: [32.7266, 74.8570], population: 502197, riskLevel: 'medium' },
];

// Group cities by risk level for easy filtering
export const getCitiesByRiskLevel = (riskLevel: string) => {
  return indianCities.filter(city => city.riskLevel === riskLevel);
};

// Get cities by state
export const getCitiesByState = (state: string) => {
  return indianCities.filter(city => city.state === state);
};

// Get high-risk coastal and river cities
export const getHighRiskCities = () => {
  return indianCities.filter(city => city.riskLevel === 'high');
};