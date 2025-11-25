export enum Page {
  LANDING = 'LANDING',
  ONBOARDING_WHO = 'ONBOARDING_WHO',
  ONBOARDING_NAME = 'ONBOARDING_NAME',
  ONBOARDING_FEELING = 'ONBOARDING_FEELING',
  ONBOARDING_GOAL = 'ONBOARDING_GOAL',
  ONBOARDING_CONTACT = 'ONBOARDING_CONTACT',
  VERIFICATION = 'VERIFICATION',
  DASHBOARD = 'DASHBOARD',
  LIVE_CALL = 'LIVE_CALL',
  PHOTO_BOOTH = 'PHOTO_BOOTH'
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  role: string; // My Self, Loved One, etc.
  feeling: string;
  primaryGoal: string;
  phone: string;
  email: string;
}

export enum PhotoMode {
  FAMILY = 'FAMILY',
  LOCATION = 'LOCATION',
  HOLIDAY = 'HOLIDAY'
}
