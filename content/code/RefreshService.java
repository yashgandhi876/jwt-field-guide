@Service
class RefreshService {
  record Rotated(long userId, String token) {}

  private final JdbcClient db;            // table login: id (text), user_id, hash, expires_at
  private final SecureRandom random = new SecureRandom();

  RefreshService(JdbcClient db) { this.db = db; }

  String login(long userId) {
    String id = UUID.randomUUID().toString(), secret = newSecret();
    db.sql("insert into login (id, user_id, hash, expires_at) values (?, ?, ?, ?)")
        .params(id, userId, hash(secret), Timestamp.from(Instant.now().plus(Duration.ofDays(30))))
        .update();
    return id + "." + secret;             // random text, not a JWT; only its hash is saved
  }

  Rotated rotate(String token) {
    String[] part = token.split("\\.", 2);
    String id = part[0], secret = part.length == 2 ? part[1] : "", next = newSecret();
    // check and swap in ONE statement, so two requests can never both win
    int swapped = db.sql("update login set hash = ? where id = ? and hash = ? and expires_at > ?")
        .params(hash(next), id, hash(secret), Timestamp.from(Instant.now()))
        .update();
    if (swapped == 0) {                   // too old, or used before: maybe a thief
      remove(id);                         // end this login for everybody who holds a copy
      throw new BadCredentialsException("Log in again");
    }
    long userId = db.sql("select user_id from login where id = ?").param(id).query(Long.class).optional()
        .orElseThrow(() -> new BadCredentialsException("Log in again"));
    return new Rotated(userId, id + "." + next);
  }

  void logout(String token) { remove(token.split("\\.", 2)[0]); }

  private void remove(String id) { db.sql("delete from login where id = ?").param(id).update(); }

  private String newSecret() {
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }

  private static String hash(String text) {
    try {
      var sha = MessageDigest.getInstance("SHA-256");
      return HexFormat.of().formatHex(sha.digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
