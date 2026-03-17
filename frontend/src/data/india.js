export const STATES = [
  // States
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  // Union Territories
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
]

export const CITIES_BY_STATE = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded'],
  'Delhi': ['New Delhi', 'Delhi', 'Noida', 'Gurugram', 'Faridabad', 'Ghaziabad'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru', 'Belagavi', 'Kalaburagi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Anand'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad', 'Ghaziabad', 'Noida', 'Mathura'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Ramagundam'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Kurnool', 'Rajamundry'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar', 'Rohtak', 'Karnal'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar'],
  'Bihar': ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Purnia'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar'],
  'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala', 'Solan', 'Mandi'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Rishikesh', 'Nainital', 'Roorkee'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa'],
  'Chandigarh': ['Chandigarh'],
  'Puducherry': ['Puducherry', 'Karaikal'],
  'Jammu & Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla'],
  'Tripura': ['Agartala', 'Udaipur'],
  'Manipur': ['Imphal'],
  'Nagaland': ['Kohima', 'Dimapur'],
  'Meghalaya': ['Shillong', 'Tura'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun'],
  'Mizoram': ['Aizawl', 'Lunglei'],
  'Sikkim': ['Gangtok'],
  'Andaman & Nicobar Islands': ['Port Blair'],
  'Lakshadweep': ['Kavaratti'],
  'Ladakh': ['Leh', 'Kargil'],
  'Dadra & Nagar Haveli and Daman & Diu': ['Daman', 'Diu', 'Silvassa'],
}

export const ALL_CITIES = Object.values(CITIES_BY_STATE).flat().sort()

export const CA_LEVELS = ['Foundation', 'Intermediate', 'Final']

export const SKILLS = [
  'Tally ERP', 'GST Compliance', 'ITR Filing', 'TDS/TCS', 'Statutory Audit',
  'Tax Audit', 'Internal Audit', 'Company Law', 'MIS Reporting', 'Excel/Advanced Excel',
  'Accounts Finalization', 'Bank Reconciliation', 'Direct Tax', 'Indirect Tax',
  'FEMA/RBI', 'ROC Compliance', 'Payroll', 'SAP', 'QuickBooks', 'Zoho Books'
]

export const WORK_AREAS = [
  'Statutory Audit', 'Tax Audit', 'Internal Audit', 'GST Compliance',
  'Direct Tax', 'Indirect Tax', 'ITR Filing', 'Accounts & MIS',
  'Company Law', 'FEMA/RBI', 'Transfer Pricing', 'Risk Advisory'
]

export const LANGUAGES = [
  'Hindi', 'English', 'Marathi', 'Gujarati', 'Tamil', 'Telugu',
  'Kannada', 'Malayalam', 'Bengali', 'Punjabi', 'Odia', 'Urdu'
]

export const FIRM_SIZES = ['Big4', 'Mid-size', 'Small']

export const STIPEND_RANGES = [
  { label: 'Any', value: '' },
  { label: '₹1,000+', value: 1000 },
  { label: '₹1,500+', value: 1500 },
  { label: '₹2,000+', value: 2000 },
  { label: '₹2,500+', value: 2500 },
  { label: '₹3,000+', value: 3000 },
]

export const APPLICATION_STATUSES = {
  applied: { label: 'Applied', color: 'bg-blue-100 text-blue-800' },
  viewed: { label: 'Viewed', color: 'bg-yellow-100 text-yellow-800' },
  shortlisted: { label: 'Shortlisted', color: 'bg-purple-100 text-purple-800' },
  interview: { label: 'Interview', color: 'bg-orange-100 text-orange-800' },
  selected: { label: 'Selected', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Not Selected', color: 'bg-red-100 text-red-800' },
}
