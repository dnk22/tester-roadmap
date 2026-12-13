import type {
  AuthResult,
  AuthState,
  AuthUser,
  LoginCredentials,
  Registration,
} from "../../auth/authTypes.ts";

export type AuthBoundary = {
  state(): AuthState;
  signIn(fields: LoginCredentials): Promise<AuthResult<AuthUser>>;
  register(
    fields: Registration,
    proofHash?: string,
  ): Promise<AuthResult<AuthUser>>;
  signOut(): Promise<AuthResult<null>>;
};
