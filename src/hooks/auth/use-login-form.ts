import { useCallback, useEffect, useRef, useState } from "react";
import { useSignIn } from "./use-sign-in";
import { AuthService } from "~/services/auth/auth.service";
import { LoginViewUtil } from "~/utils/login-view.util";

/** View-model of the sign-in form: field state, validation, the alert text and what to do after a failure */
export function useLoginForm(clientId: string | null) {
  const { state, submit, reset } = useSignIn(clientId);
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [show, setShow] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [apiEmailError, setApiEmailError] = useState<string | null>(null);
  const passcodeRef = useRef<HTMLInputElement>(null);

  const failure = state.stage === "form" ? state.failure : undefined;
  const emailInvalid = (emailTouched && !LoginViewUtil.isEmail(email)) || apiEmailError !== null;
  const emailHint = apiEmailError ?? (emailTouched && !LoginViewUtil.isEmail(email) ? LoginViewUtil.EMAIL_ERROR : LoginViewUtil.EMAIL_HINT);
  const alertText = !failure ? null : failure.kind === "wrong" ? LoginViewUtil.wrongPasscode(failure) : failure.kind === "paused" ? null : failure.message;
  const outlined = failure?.kind === "wrong";
  const ready = AuthService.canSubmit(email, passcode);

  // After a wrong passcode the field is empty and focused
  useEffect(() => {
    if (failure?.kind === "wrong") {
      setPasscode("");
      passcodeRef.current?.focus();
    }
  }, [failure]);

  const onEmail = useCallback((v: string) => {
    setEmail(v);
    setEmailTouched(false);
    setApiEmailError(null);
    reset();
  }, [reset]);
  const onPasscode = useCallback((v: string) => {
    setPasscode(v);
    reset();
  }, [reset]);

  const onSubmit = useCallback(async () => {
    if (!LoginViewUtil.isEmail(email)) {
      setEmailTouched(true);
      return;
    }
    if (!passcode.trim()) return;
    const res = await submit(email, passcode);
    if (res && res !== "admin") window.setTimeout(() => window.location.assign(res.redirectUri), 600);
  }, [email, passcode, submit]);

  // The API refuses the email itself (422 VALIDATION_ERROR): show it in the hint, as for a local check
  useEffect(() => {
    if (failure?.kind === "error" && failure.message === LoginViewUtil.EMAIL_ERROR) setApiEmailError(failure.message);
  }, [failure]);

  return {
    state, email, passcode, show, setShow, emailInvalid, emailHint, alertText: apiEmailError ? null : alertText, outlined, ready,
    onEmail, onPasscode, onSubmit, passcodeRef,
  };
}
