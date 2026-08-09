export type FieldId = 'cs' | 'eng' | 'med' | 'nur' | 'bus' | 'law' | 'agri' | 'edu'

export const ALL_FIELDS: FieldId[] = ['cs', 'eng', 'med', 'nur', 'bus', 'law', 'agri', 'edu']

export const FIELD_LABELS: Record<FieldId, string> = {
  cs: 'Computer Science & IT',
  eng: 'Engineering & Technology',
  med: 'Medicine & Health Sciences',
  nur: 'Nursing',
  bus: 'Business & Finance',
  law: 'Law',
  agri: 'Agriculture & Natural Resources',
  edu: 'Education',
}

export const scholarshipFields: Record<string, FieldId[]> = {
  'mastercard-foundation': ALL_FIELDS,
  'helb-loan': ALL_FIELDS,
  'eastlink-award': ALL_FIELDS,
  'reb-scholarship': ALL_FIELDS,
  'heslb-loan': ALL_FIELDS,
  'ethiopian-moe': ALL_FIELDS,
  chevening: ['bus', 'edu', 'law'],
  daad: ['cs', 'eng', 'agri', 'med', 'nur'],
  aaif: ALL_FIELDS,
  'uganda-nc-he': ['agri', 'eng', 'edu', 'nur'],
  'makerere-merit': ALL_FIELDS,
  'uon-vice-chancellor': ALL_FIELDS,
  'strathmore-equity': ['bus', 'cs', 'eng'],
  'wfp-somalia': ['edu', 'agri', 'bus'],
  'ur-merit': ALL_FIELDS,
  'iom-migration': ALL_FIELDS,
  'burundi-gov': ['cs', 'eng', 'agri'],
  'ford-foundation': ['law', 'edu', 'bus'],
  'south-sudan-moe': ALL_FIELDS,
  'drc-gov': ALL_FIELDS,
  'aau-moe': ['cs', 'agri', 'med', 'nur'],
  'muhas-female': ['med', 'nur'],
  'africa-bridge': ['agri', 'med', 'nur', 'eng'],
  'ug-trust': ['cs', 'eng', 'bus', 'law', 'agri'],
  kfw: ['eng', 'bus', 'agri'],
}
