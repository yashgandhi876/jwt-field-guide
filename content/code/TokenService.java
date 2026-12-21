@Service
class TokenService {
  private final JwtEncoder encoder;

  TokenService(JwtEncoder encoder) { this.encoder = encoder; }

  String accessToken(long userId, List<String> roles) {
    Instant now = Instant.now();
    var claims = JwtClaimsSet.builder()
        .id(UUID.randomUUID().toString())
        .issuer(SecurityConfig.ISSUER)
        .audience(List.of(SecurityConfig.AUDIENCE))
        .subject(String.valueOf(userId))
        .issuedAt(now)
        .expiresAt(now.plus(Duration.ofMinutes(15)))
        .claim("roles", roles)
        .build();
    var header = JwsHeader.with(MacAlgorithm.HS256).build();
    return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
  }
}

@RestController
class OrderController {
  @GetMapping("/orders")
  Map<String, String> orders(@AuthenticationPrincipal Jwt jwt) {       // already checked by the filter
    return Map.of("ordersOf", jwt.getSubject());
  }
}
