export interface PrepareItem {
  title: string
  detail: string
  icon: string
}

export interface PreparePhase {
  key: string
  label: string
  timeframe: string
  icon: string
  intro: string
  items: PrepareItem[]
}

export const preparePhases: PreparePhase[] = [
  {
    key: 'pre-departure',
    label: 'Pre-departure',
    timeframe: '8 – 12 weeks before',
    icon: 'luggage',
    intro: 'Get your documents, finances and health ready before you book your flight.',
    items: [
      { title: 'Confirm admission & acceptance letter', detail: 'Keep printed and digital copies of your offer letter, admission documents and any fee payment receipts.', icon: 'how_to_reg' },
      { title: 'Apply for your student visa', detail: 'Start early — processing can take weeks. Check the visa guide for your destination country and collect every required document.', icon: 'badge' },
      { title: 'Check passport validity', detail: 'Your passport must usually be valid for at least 6 months beyond your arrival date and have blank pages for stamps.', icon: 'airplane_ticket' },
      { title: 'Arrange accommodation', detail: 'Confirm your hostel or university residence before you travel. Note the check-in date, landlord or warden phone, and how to reach it from the airport.', icon: 'home_work' },
      { title: 'Health checks & vaccinations', detail: 'Visit your doctor for a medical check-up, update routine vaccinations and ask about travel-specific ones. Carry your yellow fever certificate if required.', icon: 'vaccines' },
      { title: 'Set up your finances', detail: 'Open or link a bank card that works abroad, set up mobile money, and check foreign-transaction fees. Budget your first 3 months in advance.', icon: 'account_balance_wallet' },
      { title: 'Buy travel insurance', detail: 'Insurance covering medical care, baggage and trip cancellation is strongly recommended for your first term.', icon: 'shield' },
      { title: 'Book your flight & university pickup', detail: 'Confirm baggage allowance (some airlines allow a student bag) and ask your university about airport pickup services.', icon: 'flight' },
      { title: 'Pack smart', detail: 'Pack essentials: original certificates, transcripts, passport photos, prescription medication, and both local and foreign currency in small amounts.', icon: 'inventory_2' },
      { title: 'Back up documents digitally', detail: 'Scan your passport, visa, admission letter and certificates and store them in the cloud and on your phone.', icon: 'cloud_upload' },
    ],
  },
  {
    key: 'travel-week',
    label: 'Travel week',
    timeframe: 'Departure day',
    icon: 'connecting_airports',
    intro: 'A calm airport day means carrying the right documents and knowing what happens when you land.',
    items: [
      { title: 'Carry documents in hand luggage', detail: 'Passport, visa approval, admission letter, proof of funds and travel insurance printouts must be in your carry-on, not your checked bag.', icon: 'work' },
      { title: 'Arrive at the airport early', detail: 'Aim to be at the airport 3 hours before international flights for check-in, security and immigration.', icon: 'schedule' },
      { title: 'Keep your bank card active', detail: 'Tell your bank you are travelling so your card is not blocked for unusual overseas use.', icon: 'credit_card' },
      { title: 'Charge your phone & download offline maps', detail: 'Have your university contact, accommodation address and emergency numbers saved offline before landing.', icon: 'map' },
      { title: 'Know the arrival process', detail: 'After landing you will pass through immigration control, baggage claim and customs. Keep your passport and visa ready.', icon: 'how_to_reg' },
    ],
  },
  {
    key: 'arrival',
    label: 'Arrival & first week',
    timeframe: 'Days 1 – 7',
    icon: 'celebration',
    intro: 'The essentials to settle in safely and get registered in your first week.',
    items: [
      { title: 'University check-in', detail: 'Report to the admissions or international office to collect your student ID and registration documents. Ask about orientation dates.', icon: 'school' },
      { title: 'Accommodation check-in', detail: 'Move into your room, meet your landlord or warden, and confirm the security arrangements and emergency contact for the building.', icon: 'door_sliding' },
      { title: 'Register with immigration', detail: 'Many countries require you to register or obtain a student permit within a set number of days. Ask your university’s international office to help.', icon: 'fact_check' },
      { title: 'Open a local bank account', detail: 'A local account makes paying rent and fees easier. Bring your passport, visa and admission letter.', icon: 'account_balance' },
      { title: 'Register with campus health services', detail: 'Visit the campus clinic to register as a patient and confirm how to access care outside clinic hours.', icon: 'medical_services' },
      { title: 'Get a local SIM & mobile money', detail: 'Buy a local SIM, activate mobile money, and save your new number with family, university and accommodation.', icon: 'sim_card' },
      { title: 'Attend orientation', detail: 'Orientation covers your programme, campus safety, student societies and who to contact when you need help.', icon: 'groups' },
      { title: 'Save emergency contacts', detail: 'Add local police, ambulance, university security and your new landlord to your phone. See the Safety page for numbers.', icon: 'contact_phone' },
    ],
  },
]

export const prepareResources: { icon: string; title: string; detail: string; href: string }[] = [
  { icon: 'badge', title: 'Student Visa Guide', detail: 'Requirements, documents, fees and steps for every destination country.', href: '/visa' },
  { icon: 'airplane_ticket', title: 'Passport Checker', detail: 'Check passport validity, entry requirements and renewal rules.', href: '/passport' },
  { icon: 'account_balance_wallet', title: 'Budget & Tuition Tools', detail: 'Plan tuition, living costs and monthly budgets for your destination.', href: '/budget' },
  { icon: 'home_work', title: 'Accommodation Finder', detail: 'Browse verified hostels, apartments and university residences.', href: '/accommodations' },
  { icon: 'contact_phone', title: 'Safety & Emergency Contacts', detail: 'Local police, ambulance, fire and student support numbers by country.', href: '/safety' },
]
