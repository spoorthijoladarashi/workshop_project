// ------------------------------------------------------------
// shared/types.ts
// Types used by BOTH the server and the browser code.
// Sharing them means the server and browser always agree on
// what the data looks like - TypeScript warns us if they don't.
// ------------------------------------------------------------

// The user info we send to the browser (never includes the password!)
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  dept: string;
  semester?: string;
}

// What the browser sends to POST /api/signup
export interface SignupBody {
  name: string;
  email: string;
  dept: string; 
  semester: string;
  password: string;
}

// What the browser sends to POST /api/login
export interface LoginBody {
  name: string;
  email: string;
  password: string;
}

export interface DeleteAccountBody {
  email: string;
  password: string;
}

// What the browser sends to POST /api/update-profile
export interface UpdateProfileBody {
  userId: string;
  name: string;
  email: string;
  dept: string;
  currentPassword: string;
  newPassword?: string;
}

// Every reply from our API has a message, and sometimes a user
export interface ApiResponse {
  message: string;
  user?: PublicUser; // "?" means this field is optional
}
