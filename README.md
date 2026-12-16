# WSDA Project — Coffee cApp UniPa

A web application that manages a network of university coffee vending machines: customers connect to a machine, top up their credit and buy drinks, technicians keep the machines supplied and repaired, and a manager supervises the whole fleet.

Built for the course *Web System Design and Architecture* (a.y. 2025/26), University of Palermo, taught by Prof. M. La Cascia.

It works together with a separate Jakarta EE service that tracks machine health:
**[WSDA Monitoraggio](https://github.com/morrivan/WSDA-Monitoraggio)**.

## Features

| Role | What they can do |
| --- | --- |
| **Customer** | Register and log in, top up credit, connect to / disconnect from a machine, buy a drink |
| **Vending machine** | A dedicated screen shows the connected user, the available beverages, and the dispensing progress |
| **Technician** | See machines needing attention, refill supplies, put a machine in maintenance, bring it back online |
| **Manager** | Create and remove machines and technicians, see the live status of every machine and technician |

Highlights:

- **Role-based security** with Spring Security: three separate filter chains (`/manager/**`, `/maintenance/**`, `/customer/**`), BCrypt-hashed passwords, and a success handler that rejects logins with the wrong role.
- **XML data exchange**: machine status, beverages, connected user and technician data are served as XML validated against XSD schemas (see `src/main/resources/static/xml`).
- **Supply tracking**: each beverage declares the supplies it needs; a machine can only dispense a drink if it has enough supplies, which are decremented on purchase.
- **Fault detection**: machine state is synchronised with the monitoring microservice (`ACTIVE`, `INACTIVE`, `SUSPENDED`, `FAULT`).

## Architecture

```
 Browser (static HTML/CSS + jQuery)
        │  REST / XML
        ▼
 ┌─────────────────────────────┐        HTTP         ┌───────────────────────────┐
 │ WSDA Project (Spring Boot)  │ ──────────────────▶ │ WSDA Monitoraggio         │
 │ controllers → services →    │  register / status  │ (Jakarta EE servlets)     │
 │ repositories (Spring Data)  │                     │ heartbeat + fault checks  │
 └──────────────┬──────────────┘                     └─────────────┬─────────────┘
                │ JPA                                              │ JDBC
                ▼                                                  ▼
        MySQL: wsda_application                          MySQL: wsda_monitoraggio
```

Package layout (`src/main/java/com/ivanmorr/wsda_project`):

- `controllers` – REST endpoints (`/api/customer`, `/api/distributor`, `/api/maintenance`, `/api/manager`)
- `services` – business logic
- `repositories` – Spring Data JPA repositories
- `models` – JPA entities (`Customer`, `Distributor`, `Beverage`, `Purchase`, `Fault`, ...)
- `security` – Spring Security configuration and user details

## Tech stack

Java 21 · Spring Boot 3.5 (Web, Data JPA, Security, Validation, Thymeleaf) · MySQL 8 · Maven · HTML/CSS/JavaScript (jQuery) · XML + XSD

## Getting started

### Prerequisites

- JDK 21
- MySQL 8 (a `docker-compose.yml` is provided)
- Optional: [WSDA Monitoraggio](https://github.com/morrivan/WSDA-Monitoraggio) running, to enable status synchronisation. Without it, the app still works and logs the failed calls.

### 1. Configure

```bash
cp .env.example .env
# edit .env and choose a database password
```

`.env` is ignored by git and is read automatically by both Spring Boot and Docker Compose.

### 2. Start MySQL

```bash
docker compose up -d
```

Or use a local MySQL installation whose root password matches `DB_PASSWORD`.

### 3. Import the sample data

The dumps in `src/main/resources/db/` create the databases and fill them with demo data
(use `docker exec -i wsda-mysql mysql -uroot -p"$DB_PASSWORD"` instead of `mysql` if you use Docker):

```bash
mysql -uroot -p < src/main/resources/db/wsda_application.sql
mysql -uroot -p < src/main/resources/db/wsda_monitoraggio.sql   # only needed for WSDA Monitoraggio
```

### 4. Run

```bash
./mvnw spring-boot:run
```

The app is available at <http://localhost:8080>. Entry points:

- Customer: `/customer/login.html`
- Technician: `/maintenance/login.html`
- Manager: `/manager/login.html`
- Machine screen: `/distributor/dashboard.html`

The demo database contains one manager (`manager@unipa.it`), two technicians (`tech01@unipa.it`, `tech02@unipa.it`) and a few customers (e.g. `mario.rossi@unipa.it`, `luca.neri@unipa.it`). All demo accounts use the password `12345678`. New customers can register from the login page.

### Configuration reference

| Variable | Default | Description |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/wsda_application` | JDBC URL |
| `DB_USERNAME` | `root` | Database user |
| `DB_PASSWORD` | – (required) | Database password |
| `MONITORING_SERVICE_URL` | `http://localhost:8081/wsda_monitoraggio_war_exploded/api/monitoring` | Base URL of WSDA Monitoraggio |

## Tests

```bash
./mvnw test
```

## Possible improvements

- Per-fault identifiers in the machine status view
- Beverage dispensing time driving the progress bar
- Automated tests for services and security rules
- Containerise both services in a single `docker-compose.yml`

## License

Released under the [MIT License](LICENSE).
