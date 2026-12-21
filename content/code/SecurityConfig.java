@Configuration
@EnableMethodSecurity
class SecurityConfig {
  static final String ISSUER = "https://auth.tea.example", AUDIENCE = "tea-api";

  @Bean
  @Order(1)                                // login and refresh: never look at an old access token here
  SecurityFilterChain auth(HttpSecurity http) throws Exception {
    return http.securityMatcher("/auth/**")
        .csrf(csrf -> csrf.disable())      // the refresh cookie is SameSite=Strict
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a.anyRequest().permitAll())
        .build();
  }

  @Bean
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable())      // the API reads a header, which browsers never add by themselves
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))   // reads "Authorization: Bearer ..."
        .build();
  }

  @Bean
  SecretKey jwtKey(@Value("${app.jwt-secret}") String base64) {        // 32 random bytes or more
    return new SecretKeySpec(Base64.getDecoder().decode(base64), "HmacSHA256");
  }

  @Bean
  JwtEncoder jwtEncoder(SecretKey key) {
    return NimbusJwtEncoder.withSecretKey(key).algorithm(MacAlgorithm.HS256).build();
  }

  @Bean
  JwtDecoder jwtDecoder(SecretKey key) {
    var decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(  // adds the exp and nbf checks
        new JwtClaimValidator<Instant>(JwtClaimNames.EXP, Objects::nonNull),   // no end time, no entry
        new JwtIssuerValidator(ISSUER), new JwtAudienceValidator(AUDIENCE)));
    return decoder;
  }

  @Bean
  JwtAuthenticationConverter jwtRoles() {                              // roles: ["ADMIN"] -> ROLE_ADMIN
    var roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthoritiesClaimName("roles");
    roles.setAuthorityPrefix("ROLE_");
    var converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(roles);
    return converter;
  }
}
