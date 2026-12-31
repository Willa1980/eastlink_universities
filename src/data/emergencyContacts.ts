export interface EmergencyNumber {
  service: string
  number: string
  note?: string
}

export interface EmergencyCountry {
  slug: string
  country: string
  police: string
  ambulance: string
  fire: string
  general: string
  helplines: EmergencyNumber[]
}

export const emergencyContacts: EmergencyCountry[] = [
  {
    slug: 'kenya',
    country: 'Kenya',
    police: '999',
    ambulance: '199',
    fire: '999',
    general: '112',
    helplines: [
      { service: 'National Emergency Service', number: '112', note: 'Works from any mobile network.' },
      { service: 'Police (alternative)', number: '911' },
      { service: 'St. John Ambulance', number: '0722 259 596', note: 'Private ambulance across major cities.' },
      { service: 'Mental Health Support (Befrienders Kenya)', number: '+254 722 178 177', note: 'Free, confidential, 24/7.' },
      { service: 'Sexual & Gender-Based Violence Hotline', number: '1195' },
      { service: 'Kenya Red Cross Emergency', number: '1199' },
    ],
  },
  {
    slug: 'uganda',
    country: 'Uganda',
    police: '999',
    ambulance: '911',
    fire: '112',
    general: '112',
    helplines: [
      { service: 'Kampala City Ambulance', number: '0800 199 999', note: 'Toll-free within Kampala.' },
      { service: 'Police (alternative)', number: '112' },
      { service: 'Fire & Rescue', number: '112' },
      { service: 'Uganda National Emergency Medical Service', number: '911' },
      { service: 'HIV/AIDS & Health Information Line', number: '0800 100 060', note: 'Toll-free.' },
    ],
  },
  {
    slug: 'tanzania',
    country: 'Tanzania',
    police: '112',
    ambulance: '114',
    fire: '115',
    general: '112',
    helplines: [
      { service: 'Police (alternative)', number: '111' },
      { service: 'EAGA Emergency (Dar es Salaam)', number: '112' },
      { service: 'Muhimbili National Hospital A&E', number: '+255 22 215 0300', note: 'Dar es Salaam.' },
      { service: 'Mental Health Helpline', number: '+255 767 730 021', note: '24/7 counselling.' },
    ],
  },
  {
    slug: 'rwanda',
    country: 'Rwanda',
    police: '112',
    ambulance: '912',
    fire: '112',
    general: '112',
    helplines: [
      { service: 'National Ambulance (SAMU)', number: '912' },
      { service: 'Rwanda National Police', number: '112' },
      { service: 'Fire Brigade', number: '112' },
      { service: 'One-Stop Centre (GBV support)', number: '3512' },
      { service: 'Mental Health (Ndera/URCS)', number: '+250 788 385 702' },
    ],
  },
  {
    slug: 'burundi',
    country: 'Burundi',
    police: '117',
    ambulance: '118',
    fire: '118',
    general: '117',
    helplines: [
      { service: 'National Police', number: '117' },
      { service: 'Fire & Ambulance', number: '118' },
      { service: 'Bujumbura Central Hospital A&E', number: '+257 22 22 33 33', note: 'Bujumbura.' },
    ],
  },
  {
    slug: 'dr-congo',
    country: 'DR Congo',
    police: '112',
    ambulance: '118',
    fire: '118',
    general: '112',
    helplines: [
      { service: 'National Police', number: '112' },
      { service: 'Fire Brigade', number: '118' },
      { service: 'Kinshasa General Hospital A&E', number: '+243 81 700 0000', note: 'Kinshasa.' },
      { service: 'UNHCR Protection Hotline', number: '+243 81 700 7606', note: 'For refugees and asylum seekers.' },
    ],
  },
  {
    slug: 'ethiopia',
    country: 'Ethiopia',
    police: '911',
    ambulance: '907',
    fire: '939',
    general: '911',
    helplines: [
      { service: 'Federal Police (alternative)', number: '991' },
      { service: 'Addis Ababa Ambulance (SAYO)', number: '907' },
      { service: 'Fire & Rescue', number: '939' },
      { service: 'Mental Health Helpline', number: '+251 91 160 0095' },
    ],
  },
  {
    slug: 'south-sudan',
    country: 'S. Sudan',
    police: '777',
    ambulance: '911',
    fire: '911',
    general: '911',
    helplines: [
      { service: 'Juba National Police', number: '777' },
      { service: 'Emergency (Juba)', number: '911' },
      { service: 'MSF Emergency Clinic', number: '+211 912 000 001', note: 'Juba — free emergency care.' },
      { service: 'UNMISS Emergency', number: '+211 912 399 234' },
    ],
  },
  {
    slug: 'somalia',
    country: 'Somalia',
    police: '888',
    ambulance: '999',
    fire: '555',
    general: '888',
    helplines: [
      { service: 'Mogadishu Police', number: '888' },
      { service: 'Ambulance (AEDC)', number: '999' },
      { service: 'Fire Brigade', number: '555' },
      { service: 'Mogadishu Emergency Call Centre', number: '555' },
    ],
  },
]

export const generalSafetyTips: { icon: string; title: string; detail: string }[] = [
  {
    icon: 'contact_phone',
    title: 'Save emergency numbers now',
    detail: 'Program the local police, ambulance and your university security line into your phone before you travel. Add an ICE (In Case of Emergency) contact.',
  },
  {
    icon: 'share_location',
    title: 'Share your location',
    detail: 'Share your live location and daily schedule with a trusted family member or friend for your first month. Let them know when you change cities.',
  },
  {
    icon: 'account_balance_wallet',
    title: 'Never carry large cash',
    detail: 'Use bank cards, mobile money and money-transfer apps. Keep a small reserve in local currency and split it between a wallet and a hidden pouch.',
  },
  {
    icon: 'directions_bus',
    title: 'Use licensed transport',
    detail: 'Prefer registered taxis, ride-hailing apps and university shuttles, especially after dark. Avoid boarding unmarked vehicles and always share the trip.',
  },
  {
    icon: 'cottage',
    title: 'Secure your accommodation',
    detail: 'Lock your door and window, check who has keys, and confirm the landlord contact. Know the nearest police post and campus security desk.',
  },
  {
    icon: 'psychology',
    title: 'Look after your mental health',
    detail: 'Homesickness and stress are normal. Most universities have free counselling — and East African Universities advisors are here for you too. Reach out early, not late.',
  },
]
