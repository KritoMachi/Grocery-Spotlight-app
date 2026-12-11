import { hasFirebase } from "@/services/firebaseConfig";
import { firebaseAuth } from "@/services/firebaseAuth";
import { localAuth } from "@/services/localAuth";
import type { AuthService } from "@/types/auth";

export const authService: AuthService = hasFirebase ? firebaseAuth : localAuth;
