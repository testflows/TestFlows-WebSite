import { isSignedIn } from "./session.js?v=d08938f2bac9";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
