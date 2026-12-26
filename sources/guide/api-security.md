# API Security

API (Application Programming Interface) security is the work of protecting an API from people who should not use it. Anyone who can find the address of an API can send requests to it.

Security answers four questions. Can anyone read the traffic on the way? Who is calling? What is the caller allowed to do? What may a page in a browser read and run?

A reading order:

```
SSL and TLS → Authentication methods → JWT → OAuth → CORS → CSP
```

<div style="break-inside: avoid">

## 1. SSL and TLS

**TLS (Transport Layer Security)** encrypts the connection between a client and a server, so nobody in between can read or change what is sent. To encrypt data means to scramble it so that only the holder of the right key can read it.

For example, a user signs in over the Wi-Fi of a cafe. Without TLS, anyone on that network can read the password.

**Why we need it.** Traffic passes through many networks that we do not control.

</div>

**SSL (Secure Sockets Layer)** is the older name for the same job. Every SSL version is broken and is no longer used, so what runs today is TLS 1.2 or 1.3. However, the name SSL is still common, and this is why certificates are still called SSL certificates.

<div style="break-inside: avoid">

TLS provides three things.

| Property | What it means |
| --- | --- |
| Encryption | Nobody in between can read the traffic |
| Integrity | Nobody in between can change it without being noticed |
| Authentication | The client knows the server is who it claims to be |

HTTPS (Hypertext Transfer Protocol Secure) is HTTP (Hypertext Transfer Protocol) carried over TLS.

</div>

<div style="break-inside: avoid">

The connection starts with a handshake, which is a short exchange of messages that sets up the encryption. A cipher is an encryption method, and a key share is the public half of the values that each side uses to build the key.

<figure>
<svg viewBox="0 0 700 215" width="92%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f5d8a"/></marker></defs>
  <g stroke="#c5cad1" stroke-dasharray="4 4"><path d="M130 32V212M570 32V212"/></g>
  <g stroke="#2f5d8a" marker-end="url(#a)"><path d="M130 60H568"/><path d="M570 95H132"/><path d="M130 170H568"/><path d="M570 198H132"/></g>
  <g fill="#2f5d8a"><rect x="60" y="4" width="140" height="28" rx="4"/><rect x="500" y="4" width="140" height="28" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="130" y="23">Client</text><text x="570" y="23">Server</text></g>
  <rect x="35" y="112" width="190" height="28" rx="4" fill="#e8ebef" stroke="#2f5d8a"/>
  <g fill="#222222" font-size="14"><text x="130" y="131">checks the certificate chain</text></g>
  <g fill="#5b6067" font-size="14"><text x="350" y="52">hello: versions, ciphers, key share</text><text x="350" y="87">hello: cipher, key share, certificate</text><text x="350" y="162">encrypted application data</text></g>
</svg>
<figcaption>Both sides derive the same session key from the two key shares. The key itself is never sent.</figcaption>
</figure>

</div>

TLS 1.3 completes this handshake in one round trip, which means one message to the server and one reply. TLS 1.2 needed two round trips, and this is most of the reason why TLS 1.3 connects faster.

**The certificate proves identity.** It carries the domain it is valid for, the public key of the server, the dates between which it is valid and the authority that issued it. A certificate authority is a company or body that checks who owns a domain.

**The server must also hold the matching private key.** The public key is shared with everyone, and the private key stays on the server. The server signs part of the handshake with the private key, which shows that the certificate belongs to it.

<div style="break-inside: avoid">

The client checks the certificate against a chain. Each certificate in the chain is signed by the one before it, and the chain starts at a root that the client already trusts.

```
Root CA  →  Intermediate CA  →  The server's certificate
(trusted by the operating system or browser)
```

</div>

<div style="break-inside: avoid">

Most certificate failures are one of four things.

| Error | Cause |
| --- | --- |
| Certificate expired | It is past its validity date |
| Hostname mismatch | The certificate is for a different domain |
| Self-signed certificate | No authority the client already trusts |
| Incomplete chain | The server did not send the intermediate certificate |

</div>

**An incomplete chain is the hardest one to notice.** A browser often has a saved copy of the intermediate certificate, so the page loads. However, a client running on a server can fail on the same endpoint.

**mTLS (mutual TLS) verifies both sides.** The client presents a certificate too. This is common between internal services, where there is no user to sign in and both ends are ours.

<div style="break-inside: avoid">

**HSTS (HTTP Strict Transport Security) stops plain HTTP requests.** The server asks for it with one response header.

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

After a browser receives that header over HTTPS, it uses HTTPS for the site by itself for `max-age` seconds, which here is one year. So a later request to `http://` never leaves the machine as plain text.

</div>

**The first visit is not protected.** The browser has not received the header yet, and it ignores the header over plain HTTP. A site can ask to be on the preload list that is built into browsers, which covers the first visit too.

**TLS has two limits.** It protects data while it moves, but not where the data is stored and not from the server itself. Also, if TLS ends at a load balancer, the traffic behind it is plain text unless it is encrypted again.

```
TLS → nobody between the client and the server can read or change the traffic
```

<div style="break-inside: avoid">

## 2. Authentication methods

**Authentication** finds out who is calling, and **authorization** decides what the caller is allowed to do. The two words are easy to mix up.

```
Authentication → who is calling
Authorization  → what they are allowed to do
```

For example, Ravi may read employee 1, but only an admin may delete employee 1.

**Why we need it.** A server has to know who sent a request before it can decide what to allow.

</div>

<div style="break-inside: avoid">

Every request has to carry proof of who is calling. These are the ways to carry it.

| Method | What the client sends | Where it fits |
| --- | --- | --- |
| Basic | Username and password, every request | Internal tools and scripts |
| API key | A fixed secret string | One service calling another |
| Bearer token | A token issued after signing in | Most modern APIs |
| Cookie and session | A session id the browser stores | Server-rendered web apps |
| mTLS | A client certificate | Service to service inside a network |

A token is a string that stands for a user who has already signed in. A server-rendered web app is one where the server builds each page.

</div>

<div style="break-inside: avoid">

**Basic authentication sends the username and password in a header on every request.**

```http
GET /employees/1 HTTP/1.1
Authorization: Basic cmF2aTpzM2NyZXQ=
```

That value is the Base64 form of `ravi:s3cret`. Base64 is encoding, not encryption, so anyone who sees the header has the password. It is only acceptable over HTTPS, and even then the password is sent on every single call.

</div>

<div style="break-inside: avoid">

When no credentials arrive, the server asks for them. The `realm` names the protected area.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Basic realm="employees"
```

</div>

<div style="break-inside: avoid">

**An API key is a fixed secret that identifies an application rather than a person.**

```http
GET /employees/1 HTTP/1.1
X-API-Key: ak_live_9f2b7c41
```

A key does not expire by default. So we limit what it is allowed to do, we replace it on a schedule and we keep it out of URLs (Uniform Resource Locators). A key in a query string is saved in server logs, browser history and referrer headers.

</div>

<div style="break-inside: avoid">

**A bearer token is issued once the user has signed in, and it is sent on each request afterwards.**

```http
GET /employees/1 HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

The word "Bearer" means exactly what it says, so whoever holds the token can use it. The token is usually a [JWT (JSON Web Token)](#3-jwt), which is a signed token that carries facts about the user.

</div>

<div style="break-inside: avoid">

**Cookie and session authentication keeps the state on the server.** A session is the record that the server saves when a user signs in. A cookie is a small value that the browser saves and sends back. Here the cookie holds only the id of the session.

```http
HTTP/1.1 200 OK
Set-Cookie: SESSIONID=8f3b2a; HttpOnly; Secure; SameSite=Lax; Path=/
```

The browser then sends the cookie with every request automatically.

```http
GET /employees/1 HTTP/1.1
Cookie: SESSIONID=8f3b2a
```

</div>

<div style="break-inside: avoid">

Three flags on the cookie protect it. XSS (cross-site scripting) is an attack where a script from an attacker runs inside our page.

| Flag | What it does |
| --- | --- |
| `HttpOnly` | JavaScript cannot read the cookie, so an XSS bug cannot steal it |
| `Secure` | The cookie is sent over HTTPS only |
| `SameSite=Lax` | The cookie is not sent on most cross-site requests |

</div>

<div style="break-inside: avoid">

**Interviews often ask us to compare cookies and tokens.**

```
Cookie: sign in → server stores a session → Set-Cookie → browser returns it
Token:  sign in → server signs a token    → response body → client returns it
```

CSRF (cross-site request forgery) is an attack where another site makes our browser send a request that carries our cookie. `localStorage` is a place in the browser where scripts can save and read values.

| | Cookie and session | Bearer token |
| --- | --- | --- |
| State | Held on the server | Held in the token |
| Sent by | The browser, automatically | The client, deliberately |
| Ending a session | Delete it on the server | Hard, the token stays valid |
| CSRF | Exposed, needs a token or `SameSite` | Not exposed, the header is not sent automatically |
| Script stealing it | `HttpOnly` protects it | Readable if stored in `localStorage` |
| Mobile and other clients | Awkward | Natural |
| Scaling out | Needs a shared session store | Any server can verify it |

</div>

**Neither is better in every case.** The browser sends a cookie automatically, so JavaScript never needs to read it. However, the same automatic sending is what makes CSRF possible.

**Many applications put a JWT inside an `HttpOnly` cookie.** Scripts then cannot read the token. The browser sends it automatically again, so these applications still need protection against CSRF.

**[OAuth (Open Authorization)](#4-oauth) is not another method on this list.** OAuth is how a client gets a bearer token when the data belongs to a user on another service. Once the client has the token, it sends it like any other bearer token.

<div style="break-inside: avoid">

## 3. JWT

A **JWT** is a token used to securely transmit information and authenticate users. Here, "securely" means that nobody can change the information without being detected.

For example, a request arrives with a token that says the user is Ravi with the role `admin`. The server only has to check the signature and the expiry time.

**Why we need it.** The server can check a JWT without looking anything up.

</div>

<div style="break-inside: avoid">

A JWT has three parts joined by dots.

<figure>
<svg viewBox="0 0 780 110" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <g fill="#2f5d8a"><rect x="20" y="4" width="220" height="38" rx="4"/><rect x="280" y="4" width="220" height="38" rx="4"/><rect x="540" y="4" width="220" height="38" rx="4"/></g>
  <g fill="#222222" font-size="28" font-weight="bold"><text x="260" y="30">.</text><text x="520" y="30">.</text></g>
  <g fill="#ffffff" font-size="16" font-weight="bold"><text x="130" y="28">Header</text><text x="390" y="28">Payload</text><text x="650" y="28">Signature</text></g>
  <g fill="#5b6067" font-size="15"><text x="130" y="68">algorithm and</text><text x="130" y="87">token type</text><text x="390" y="68">claims: who, what,</text><text x="390" y="87">when it expires</text><text x="650" y="68">proves the first two</text><text x="650" y="87">were not changed</text></g>
</svg>
<figcaption>Each part is Base64url encoded. The first two are readable by anyone who has the token.</figcaption>
</figure>

Base64url is a form of Base64 that is safe to put in a URL. A claim is one fact in the payload, such as the role of the user.

</div>

<div style="break-inside: avoid">

This is a whole token. It is one long string, shown here on three lines so that it fits the page.

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSIsIm5hbWUi
OiJSYXZpIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzY5NzkwMTQzLCJleHAiOjE3
Njk4NzY1NDN9.vZm_iXZwS_0kc7F5KB6JXDbMweFt0RMKX65RXGlVZ-M
```

</div>

<div style="break-inside: avoid">

The first two parts decode to plain JSON (JavaScript Object Notation).

```json
{ "alg": "HS256", "typ": "JWT" }
```

```json
{
  "sub": "12345",
  "name": "Ravi",
  "role": "admin",
  "iat": 1769790143,
  "exp": 1769876543
}
```

</div>

<div style="break-inside: avoid">

The claims in the payload have agreed names.

| Claim | Meaning |
| --- | --- |
| `sub` | Subject. Who the token is about |
| `iss` | Issuer. Who created it |
| `aud` | Audience. Which service it is for |
| `exp` | Expiry time |
| `iat` | Issued at |
| `nbf` | Not valid before |
| `jti` | Token id, used to revoke a single token |

The `iat` and `exp` values count the seconds since 1 January 1970. To revoke a token means to stop accepting it.

</div>

<div style="break-inside: avoid">

The client sends the token on every request.

```http
GET /employees/1 HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

</div>

<div style="break-inside: avoid">

We can create a token in Java with the JJWT library, version 0.12 or later. The `key` is a secret that the server holds.

```java
String token = Jwts.builder()
        .subject("12345")
        .claim("role", "admin")
        .expiration(Date.from(Instant.now().plus(Duration.ofHours(1))))
        .signWith(key)
        .compact();
```

</div>

**A JWT is signed, not encrypted.** The signature proves that nobody changed the contents, but it does not hide them. Anyone who has the token can read the payload, so a password, a card number or anything private must not be in it.

**There is also an encrypted form of JWT, called JWE (JSON Web Encryption).** It is much less common, so in an interview "JWT" normally means the signed form.

**The server keeps no session.** It verifies the signature with a key that it already has. So many servers can accept the same token without a shared session store. This is the benefit of a JWT, but it also has a cost.

**A JWT cannot be cancelled easily.** Once it is issued, it stays valid until the `exp` time. Signing out on the client does not stop the token from working.

There are two usual answers. We can give the token a short life and use a refresh token to get a new one. Or we can keep a deny list of `jti` values, but then the server has to do the lookup that the token was meant to avoid.

**The server must choose the algorithm.** A server that trusts the `alg` field in the header can be given a token that says `"alg": "none"`, which means no signature. So we verify with the algorithm that the server expects, not the one the token claims.

```
JWT → signed facts about a user, readable by anyone, valid until it expires
```

<div style="break-inside: avoid">

## 4. OAuth

**OAuth** allows an application to access a user's resources without sharing their password.

For example, a meeting app wants to read our calendar, but we do not want to give it the password of our email account.

**Why we need it.** An application often needs data that another service holds for the user.

</div>

<div style="break-inside: avoid">

Four roles take part.

| Role | Who it is |
| --- | --- |
| Resource owner | The user who owns the data |
| Client | The application asking for access |
| Authorization server | Signs users in and issues tokens |
| Resource server | Holds the data and accepts tokens |

</div>

<div style="break-inside: avoid">

The common flow is the authorization code flow. A flow is the order of the steps that lead to a token. The code is a short-lived value that can be exchanged for a token, and the client secret is a password that belongs to the application itself.

<figure>
<svg viewBox="0 0 780 245" width="96%" font-family="Calibri, Carlito, Arial, sans-serif" text-anchor="middle">
  <defs><marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f5d8a"/></marker></defs>
  <g stroke="#c5cad1" stroke-dasharray="4 4"><path d="M90 32V240M390 32V240M690 32V240"/></g>
  <g stroke="#2f5d8a" marker-end="url(#b)"><path d="M90 60H388"/><path d="M390 88H92"/><path d="M90 116H688"/><path d="M690 144H92"/><path d="M90 172H388"/><path d="M390 200H688"/><path d="M690 228H392"/></g>
  <g fill="#2f5d8a"><rect x="10" y="4" width="160" height="28" rx="4"/><rect x="310" y="4" width="160" height="28" rx="4"/><rect x="605" y="4" width="170" height="28" rx="4"/></g>
  <g fill="#ffffff" font-size="14"><text x="90" y="23">Browser</text><text x="390" y="23">Application</text><text x="690" y="23">Authorization server</text></g>
  <g fill="#5b6067" font-size="14"><text x="240" y="54">open the app</text><text x="240" y="82">redirect to sign in</text><text x="390" y="110">sign in and approve</text><text x="390" y="138">redirect back with a code</text><text x="240" y="166">the code</text><text x="540" y="194">code and client secret</text><text x="540" y="222">access token</text></g>
</svg>
<figcaption>The code travels through the browser. The secret and the token never do.</figcaption>
</figure>

</div>

**The split between the two paths is the reason for this flow.** The short-lived code can pass through the browser safely, because it is useless without the client secret, and the secret stays on the server.

<div style="break-inside: avoid">

**Grant types are the different ways a client gets a token.** Which one we use depends on what the client is.

| Grant type | Used by | Notes |
| --- | --- | --- |
| Authorization Code | Server-side web apps | The default for anything with a user |
| Authorization Code with PKCE (Proof Key for Code Exchange) | Mobile apps, single page apps | Adds a proof step, since these cannot keep a secret |
| Client Credentials | One service calling another | No user involved |
| Refresh Token | Any client with a refresh token | Gets a new access token without asking the user again |
| Device Code | TVs, consoles, devices with no keyboard | The user approves on a phone instead |
| Implicit | Nothing new | Deprecated. It returned the token in the URL |
| Resource Owner Password | Nothing new | Deprecated. The client saw the password |

Deprecated means that it should not be used any more.

</div>

**Interviews often ask about PKCE.** A public client, such as a mobile app, cannot hide a secret. So it first sends a hash of a random value, and it sends the original value when it exchanges the code.

A hash is a fixed-length value computed from data, and it cannot be turned back into the data. So an attacker who steals the code cannot use it. Current advice is to use PKCE for server-side apps too.

**OAuth is authorization, not authentication.** It answers "may this app read the user's calendar", not "who is this user". OpenID Connect (OIDC) is a layer on top of OAuth that adds an ID token, which is a JWT describing the user.

"Sign in with Google" is OIDC, not plain OAuth.

```
OAuth → an app gets limited access without the user's password
OIDC  → OAuth plus an ID token that says who the user is
```

<div style="break-inside: avoid">

## 5. CORS

**CORS (Cross-Origin Resource Sharing)** allows a web browser to access resources from a different origin. An origin is the scheme, the host and the port together, and all three must match.

```
https://app.example.com        and  https://api.example.com   → different
https://app.example.com        and  http://app.example.com    → different
https://app.example.com        and  https://app.example.com:8443 → different
```

</div>

<div style="break-inside: avoid">

For example, a page on `https://app.example.com` calls the API on `https://api.example.com`. These are two different origins, so the page can read the reply only if the API allows the origin of the page.

**Why we need it.** By default, a browser does not let a page read a response from another origin, and this rule is called the same-origin policy. CORS is how a server allows it for the origins it trusts.

Without the same-origin policy, a page on a harmful site could call the API of a bank. The browser can attach our cookies automatically, so that page could read our account data.

</div>

<div style="break-inside: avoid">

For a plain `GET`, the browser adds an `Origin` header and checks the reply.

```
GET /employees/1 HTTP/1.1
Origin: https://app.example.com
```

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
```

Without the `Access-Control-Allow-Origin` header the browser blocks the response. The page sees an error, even though the server ran the request.

</div>

<div style="break-inside: avoid">

**Anything beyond a simple request gets a preflight.** A preflight is a request that asks for permission before the real request. A custom header, a `PUT` or `DELETE`, or a JSON content type makes the browser send one with the `OPTIONS` method.

```
OPTIONS /employees/1 HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: Authorization, Content-Type
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, PUT, DELETE
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Max-Age: 86400
```

The real `PUT` is sent only after this reply allows it. `Access-Control-Max-Age` tells the browser for how many seconds it may reuse the answer without asking again.

</div>

<div style="break-inside: avoid">

These are the CORS response headers.

| Header | What it does |
| --- | --- |
| `Access-Control-Allow-Origin` | Which origin may read the response |
| `Access-Control-Allow-Methods` | Which methods are allowed |
| `Access-Control-Allow-Headers` | Which request headers are allowed |
| `Access-Control-Allow-Credentials` | Whether cookies may be sent |
| `Access-Control-Max-Age` | How long a preflight result may be reused |

</div>

**The browser enforces CORS, not the server.** Tools such as `curl` and Postman ignore it completely. This is why an endpoint can work in a terminal and fail in a page.

**CORS is not a defense against an attacker.** It protects the browser session of the user. Anything that is not a browser can still call the endpoint, so the API needs real authentication.

**`Access-Control-Allow-Origin: *` cannot be combined with credentials.** Credentials here means cookies and other sign-in data. With `Allow-Credentials: true`, the origin has to be named exactly.

```
CORS → the browser asking the server whether this page may read the answer
```

<div style="break-inside: avoid">

## 6. CSP

**CSP (Content Security Policy)** is a response header that tells the browser which sources a page may load scripts, styles and other resources from.

For example, an attacker manages to put a `<script>` tag into a comment on our page, but the browser refuses to run it because the policy does not allow that source.

**Why we need it.** It limits the damage of XSS.

</div>

<div style="break-inside: avoid">

This policy is one header. It is shown on several lines so that it is easy to read.

```http
Content-Security-Policy: default-src 'self';
  script-src 'self' https://cdn.example.com;
  connect-src 'self' https://api.example.com;
  img-src 'self' data:;
  frame-ancestors 'none'
```

</div>

<div style="break-inside: avoid">

Each directive is one rule, and it names a kind of resource.

| Directive | What it controls |
| --- | --- |
| `default-src` | The fallback for resource types that are not named separately |
| `script-src` | Where scripts may be loaded from |
| `style-src` | Where stylesheets may be loaded from |
| `img-src` | Where images may be loaded from |
| `connect-src` | Where `fetch`, `XMLHttpRequest` and WebSockets may go |
| `form-action` | Where a form may submit |
| `frame-ancestors` | Who may place this page inside a frame |

</div>

**`default-src` does not cover every directive.** `form-action` and `frame-ancestors` do not fall back to it. So we have to name them ourselves.

<div style="break-inside: avoid">

The values name a source.

| Value | Meaning |
| --- | --- |
| `'self'` | The page's own origin |
| `'none'` | Nothing at all |
| `https://cdn.example.com` | That exact origin |
| `data:` | Data URLs, used for small inline images |
| `'unsafe-inline'` | Inline scripts and styles. It removes most of the protection |
| `'nonce-a1b2c3'` | Only tags carrying this one-time value |

Inline means written inside the page itself. A nonce is a random value that the server creates new for every response.

</div>

<div style="break-inside: avoid">

**Report-only mode is how we introduce a policy.** Nothing is blocked, and every violation is reported. So we can write the real policy from what the site actually loads.

```http
Content-Security-Policy-Report-Only: default-src 'self'; report-uri /csp-report
```

The `report-uri` directive is the older way to name the report address, and `report-to` is meant to replace it.

</div>

**`frame-ancestors 'none'` is the modern replacement for `X-Frame-Options`.** It stops another site from showing our page inside a frame and tricking a user into clicking something.

<div style="break-inside: avoid">

**CSP and CORS are both browser rules, and they answer opposite questions.**

| | CORS | CSP |
| --- | --- | --- |
| The question | May this page read a response from another origin | May this page load a resource from this source |
| Set by | The server being called | The server that served the page |
| Protects | An API's data from other pages | A page's users from injected content |
| Header | `Access-Control-Allow-Origin` | `Content-Security-Policy` |

```
CORS → what this page may read
CSP  → what this page may load and run
```

</div>

<div style="break-inside: avoid">

## The pieces together

| Piece | What it answers |
| --- | --- |
| TLS | Can anyone between us read or change this |
| Authentication method | How a request proves who is calling |
| JWT | What do we know about this user, without a lookup |
| OAuth | May this app act for this user, without their password |
| OIDC | Who is this user |
| CORS | May this page read this response |
| CSP | May this page load and run this resource |

</div>

The pieces work together, and one does not replace another. TLS carries everything else, so without it anyone on the network can read the passwords and tokens that the other pieces use.

Authentication decides whose request this is, and OAuth is one way to get the token that authentication then checks. CORS and CSP apply only in a browser, and they protect different things.

For example, in a food delivery application, every connection uses HTTPS, and the app only calls `https://` addresses. HSTS protects the users of the website, because their browser stops using plain HTTP after the first visit.

Signing in uses OIDC with the authorization code flow and PKCE, because a mobile app cannot keep a secret. Every call after that carries a JWT in an `Authorization` header, and each service verifies it without a database lookup.

The internal dashboard is served from a different origin from the API. So the API allows that one origin and no other. It does this with the `Access-Control-Allow-Origin` header. The dashboard also sends a CSP that allows scripts only from its own origin and one CDN (Content Delivery Network).

As practice, we can paste the sample token from this document into a JWT decoder and read the claims. It shows that a JWT hides nothing, and we should never paste a real token into a website.

We can then open a site in a browser and look at its response headers for `Strict-Transport-Security` and `Content-Security-Policy`.
