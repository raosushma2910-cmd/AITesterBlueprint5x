export const DATABASE_NAME = 'career-pilot'
export const DATABASE_VERSION = 2

export type BaseEntity = {
  id: string
  createdAt: string
  updatedAt: string
}

export type ApplicationStatus =
  | 'Wishlist'
  | 'Applied'
  | 'Follow-up'
  | 'Interview'
  | 'Offer'
  | 'Rejected'

export type JobApplication = BaseEntity & {
  companyName: string
  jobTitle: string
  status: ApplicationStatus
  applicationDate?: string
  dateAdded: string
  location?: string
  workMode?: 'Remote' | 'Hybrid' | 'On-site'
  employmentType?: string
  jobUrl?: string
  companyUrl?: string
  salaryRange?: string
  currency?: string
  priority: 'High' | 'Medium' | 'Low'
  tags: string[]
  notes?: string
  jobDescription?: string
  archived: boolean
  resumeId?: string
}

export type Company = BaseEntity & {
  name: string
  website?: string
}

export type Recruiter = BaseEntity & {
  name: string
  companyId?: string
  companyName?: string
  designation?: string
  email?: string
  phone?: string
  linkedInUrl?: string
  contactSource?: string
  referralContact?: string
  notes?: string
  applicationIds: string[]
  lastContactDate?: string
  nextContactDate?: string
}

export type RecruiterCommunication = BaseEntity & {
  recruiterId: string
  applicationId?: string
  contactDate: string
  method: 'Email' | 'Phone' | 'LinkedIn' | 'Meeting' | 'Other'
  notes?: string
  response?: string
  nextContactDate?: string
}

export type Interview = BaseEntity & {
  applicationId: string
  roundNumber: number
  roundType: 'HR screening' | 'Technical' | 'Coding' | 'Automation testing' | 'Manual testing' | 'System design' | 'Managerial' | 'Client round' | 'Final HR' | 'Other'
  interviewDate?: string
  startTime?: string
  endTime?: string
  interviewerName?: string
  interviewerDesignation?: string
  interviewerContact?: string
  meetingUrl?: string
  format?: 'Remote' | 'Phone' | 'On-site'
  location?: string
  preparationNotes?: string
  topics: string[]
  questionsAsked?: string
  answers?: string
  feedback?: string
  result: 'Scheduled' | 'Completed' | 'Passed' | 'Failed' | 'Rescheduled' | 'Cancelled' | 'Pending feedback'
  nextRound?: string
}

export type FollowUp = BaseEntity & {
  applicationId: string
  scheduledAt: string
  type: 'Email' | 'Phone call' | 'LinkedIn' | 'Meeting' | 'Application' | 'Custom'
  contactPerson?: string
  communicationMethod?: 'Email' | 'Phone' | 'LinkedIn' | 'Meeting' | 'Other'
  notes?: string
  recruiterResponse?: string
  responseDate?: string
  completed: boolean
  snoozedUntil?: string
}

export type Reminder = BaseEntity & {
  applicationId?: string
  scheduledAt: string
  category: 'interview' | 'follow-up' | 'application' | 'recruiter' | 'custom'
  status: 'scheduled' | 'completed' | 'snoozed' | 'cancelled'
}

export type Resume = BaseEntity & {
  name: string
  version: number
  category?: 'Senior QA' | 'QA Lead' | 'SDET' | 'Automation Testing' | 'AI Testing' | 'Other'
  description?: string
  skills: string[]
  fileName?: string
  mimeType?: string
  size?: number
  blob?: Blob
  archived: boolean
}

export type Document = BaseEntity & {
  name: string
  mimeType: string
  size: number
  applicationId?: string
  resumeId?: string
}

export type Offer = BaseEntity & {
  applicationId: string
  company: string
  jobTitle: string
  expectedCtc?: number
  offeredCtc?: number
  fixedSalary?: number
  variableSalary?: number
  bonus?: number
  benefits?: string
  currency: string
  joiningDate?: string
  offerReceivedDate?: string
  offerExpiryDate?: string
  noticePeriod?: string
  negotiationHistory?: string
  decisionNotes?: string
  status: 'Received' | 'Negotiating' | 'Accepted' | 'Declined' | 'Expired'
}

export type Activity = BaseEntity & {
  applicationId: string
  type: string
  occurredAt: string
  previousStatus?: ApplicationStatus
  nextStatus?: ApplicationStatus
}

export type Goal = BaseEntity & {
  name: string
  target: number
  period: 'week' | 'month'
  current: number
}

export type Skill = BaseEntity & {
  name: string
  category?: string
  level?: string
}

export type CareerPreparation = BaseEntity & {
  title: string
  roleCategory?: string
  category: 'Learning goal' | 'Skill checklist' | 'Interview preparation' | 'Company research' | 'Mock interview' | 'Career goal'
  notes?: string
  progress: number
  completed: boolean
}

export type Setting = {
  key: string
  value: unknown
  updatedAt: string
}
