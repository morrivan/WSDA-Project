# Istruzioni per il database

## Prerequisiti

- **Avere MySQL installato**: Io l'ho installato tramite docker compose (più sotto ho inserito il codice)
- In caso di installazione locale:Impostare come password di root a **1234**
  Questo perchè i file properties di SpringBoot sono configurati per avere come credeziali **root:1234**

## Istruzioni

1. Localizzare i files "wsda-application.sql" e "wsda-monitoraggio.sql" nella cartella resources/db/ del progetta principale SpringBoot. Essi sono i dump dei database su cui ho lavorato. Su questi dumb è compresa la creazione del database.
2. Eseguire i comandi:

   ```bash
   mysql -u root -p1234 < wsda-application.sql
   # versione con docker (dopo averlo avviato)
   docker exec -i mysql-container mysql -u root -p1234 < wsda-application.sql
   ```

   ```bash
   mysql -u root -p1234 < wsda-monitoraggio.sql
   ```

   Essi servono per ripristinare i dump dei database. NOTA: il "-p1234" indica che per l'utente root la passowrd è "1234".

   Se si è avviato MySQL tramite container, i comandi sono i seguenti:

   ```bash
   docker exec -i mysql-container mysql -u root -p1234 < wsda-application.sql
   ```

   ```bash
   docker exec -i mysql-container mysql -u root -p1234 < wsda-monitoraggio.sql
   ```

3. Verificare dentro l'ambiente MySQL se i database sono stati importati correttamente
   ```mysql
   SHOW DATABASES;
   ```

## Docker Compose per l'installazione di MySQL su container

Di seguito è indicato il codice da inserire dentro il file docker-compose.yml

```yml
services:
  mysql:
    image: mysql:latest
    container_name: mysql-container
    environment:
      MYSQL_ROOT_PASSWORD: 1234
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql

volumes:
  mysql-data:
```

Per avviare il container:

```bash
docker-compose up -d
```
