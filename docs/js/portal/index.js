import { isSignedIn } from "./session.js?v=3f542f078ee7";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
