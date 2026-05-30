# BidVault

Trabajo practico de subastas con backend Java Spring Boot, base MySQL y frontend React Native con Expo.

## Backend

```bash
cd backend
mvn spring-boot:run
```

La API queda en `http://localhost:8080/api`.

Variables utiles:

```bash
DB_URL=jdbc:mysql://localhost:3306/bidvault?createDatabaseIfNotExist=true
DB_USER=root
DB_PASSWORD=tu_clave
```

## Base de datos

En MySQL Workbench ejecutar:

1. `database/schema.sql`
2. `database/seed.sql`

Spring Boot tambien puede crear/actualizar tablas automaticamente con `spring.jpa.hibernate.ddl-auto=update`.

## Frontend

```bash
cd mobile
npm install
npm run start
```

Usuario demo:

```text
demo@bidvault.com
123456
```

Si se prueba en un telefono fisico, cambiar `EXPO_PUBLIC_API_URL` por la IP local de la PC:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080/api
```
