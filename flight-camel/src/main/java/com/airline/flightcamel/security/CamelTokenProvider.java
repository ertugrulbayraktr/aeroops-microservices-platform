package com.airline.flightcamel.security;

import io.quarkus.oidc.client.OidcClient;
import io.quarkus.oidc.client.Tokens;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

/**
 * Camel'in Flight Service'e istek atarken kullandigi makine token'i.
 * Kullanici girisi yoktur: Keycloak'a client-id + secret ile gidilir
 * (client credentials flow) ve flight-camel service account'unun
 * flight-admin rolunu tasiyan bir JWT alinir.
 */
@ApplicationScoped
public class CamelTokenProvider {

    @Inject
    OidcClient oidcClient;

    private volatile Tokens tokens;

    public synchronized String bearerToken() {
        if (tokens == null || tokens.isAccessTokenExpired()) {
            tokens = oidcClient.getTokens().await().indefinitely();
        }
        return "Bearer " + tokens.getAccessToken();
    }
}
