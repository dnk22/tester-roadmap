import { mapStorageError, type DataError } from "../dataErrors.ts";
import { ObsoleteDataOwnerError } from "./localOwner.ts";

export function targetStorageError(error: unknown): DataError {
  return error instanceof ObsoleteDataOwnerError
    ? "CANCELLED"
    : mapStorageError(error);
}
