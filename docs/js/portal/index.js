import { isSignedIn } from "./session.js?v=3558f089ef06";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
