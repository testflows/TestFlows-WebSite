import { isSignedIn } from "./session.js?v=7bee27897828";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
