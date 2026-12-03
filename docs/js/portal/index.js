import { isSignedIn } from "./session.js?v=436e17727397";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
