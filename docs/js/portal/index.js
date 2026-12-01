import { isSignedIn } from "./session.js?v=4f89a0975601";

window.location.replace(
  isSignedIn() ? "/machine/portal/account/" : "/machine/portal/login/"
);
