@RestController
@RequestMapping("/auth")
class AuthController {
  record Login(String email, String password) {}

  private final UserService users;               // yours: checks passwords, loads roles
  private final TokenService tokens;
  private final RefreshService refresh;

  AuthController(UserService users, TokenService tokens, RefreshService refresh) {
    this.users = users;
    this.tokens = tokens;
    this.refresh = refresh;
  }

  @PostMapping("/login")
  ResponseEntity<Map<String, String>> login(@RequestBody Login form) {
    User user = users.checkPassword(form.email(), form.password());    // throws BadCredentialsException
    return answer(user, refresh.login(user.id()));
  }

  @PostMapping("/refresh")
  ResponseEntity<Map<String, String>> refresh(@CookieValue(defaultValue = "") String refresh) {
    var next = this.refresh.rotate(refresh);
    User user = users.activeById(next.userId());     // fresh roles; BadCredentialsException if blocked
    return answer(user, next.token());
  }

  @PostMapping("/logout")
  ResponseEntity<Void> logout(@CookieValue(defaultValue = "") String refresh) {
    this.refresh.logout(refresh);
    return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
  }

  @ExceptionHandler(BadCredentialsException.class)
  ResponseEntity<Map<String, String>> refused() {
    return ResponseEntity.status(401)
        .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO))
        .body(Map.of("error", "Log in again"));
  }

  private ResponseEntity<Map<String, String>> answer(User user, String refreshToken) {
    return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie(refreshToken, Duration.ofDays(30)))
        .body(Map.of("accessToken", tokens.accessToken(user.id(), user.roles())));
  }

  private static String cookie(String value, Duration life) {
    return ResponseCookie.from("refresh", value)
        .httpOnly(true).secure(true).sameSite("Strict").path("/auth").maxAge(life).build().toString();
  }
}
