CREATE DATABASE IF NOT EXISTS bidvault CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bidvault;

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    document_number VARCHAR(30),
    phone VARCHAR(30),
    role ENUM('CLIENTE','DUENIO','EMPLEADO','SUBASTADOR') NOT NULL DEFAULT 'CLIENTE',
    category ENUM('COMUN','ESPECIAL','PLATA','ORO','PLATINO') NOT NULL DEFAULT 'COMUN',
    admitted BIT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS subastas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(500) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    status ENUM('ABIERTA','CERRADA') NOT NULL DEFAULT 'ABIERTA',
    category ENUM('COMUN','ESPECIAL','PLATA','ORO','PLATINO') NOT NULL DEFAULT 'COMUN',
    location VARCHAR(350) NOT NULL,
    capacity INT,
    has_deposit BIT NOT NULL DEFAULT 0,
    own_security BIT NOT NULL DEFAULT 0,
    cover_image_url VARCHAR(300)
);

CREATE TABLE IF NOT EXISTS productos (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    auction_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(900) NOT NULL,
    base_price DECIMAL(18,2) NOT NULL,
    commission DECIMAL(18,2) NOT NULL,
    available BIT NOT NULL DEFAULT 1,
    sold BIT NOT NULL DEFAULT 0,
    image_url VARCHAR(300),
    documentation_url VARCHAR(300),
    CONSTRAINT fk_productos_subastas FOREIGN KEY (auction_id) REFERENCES subastas(id),
    CONSTRAINT chk_producto_precio CHECK (base_price > 0.01),
    CONSTRAINT chk_producto_comision CHECK (commission > 0.01)
);

CREATE TABLE IF NOT EXISTS pujas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    winner BIT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pujas_productos FOREIGN KEY (product_id) REFERENCES productos(id),
    CONSTRAINT fk_pujas_usuarios FOREIGN KEY (user_id) REFERENCES usuarios(id),
    CONSTRAINT chk_puja_importe CHECK (amount > 0.01)
);

CREATE TABLE IF NOT EXISTS favoritos (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    CONSTRAINT fk_favoritos_usuarios FOREIGN KEY (user_id) REFERENCES usuarios(id),
    CONSTRAINT fk_favoritos_productos FOREIGN KEY (product_id) REFERENCES productos(id),
    CONSTRAINT uk_favorito UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS notificaciones (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    message VARCHAR(500) NOT NULL,
    readed BIT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notificaciones_usuarios FOREIGN KEY (user_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS metodos_pago (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    brand VARCHAR(40) NOT NULL,
    last_four VARCHAR(4) NOT NULL,
    expiration VARCHAR(7) NOT NULL,
    preferred BIT NOT NULL DEFAULT 0,
    CONSTRAINT fk_metodos_pago_usuarios FOREIGN KEY (user_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS direcciones (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    street VARCHAR(150) NOT NULL,
    city VARCHAR(80) NOT NULL,
    province VARCHAR(80) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    preferred BIT NOT NULL DEFAULT 0,
    CONSTRAINT fk_direcciones_usuarios FOREIGN KEY (user_id) REFERENCES usuarios(id)
);
