package com.bidvault.config;

import com.bidvault.model.Address;
import com.bidvault.model.Auction;
import com.bidvault.model.AuctionStatus;
import com.bidvault.model.Category;
import com.bidvault.model.Notification;
import com.bidvault.model.PaymentMethod;
import com.bidvault.model.Product;
import com.bidvault.model.User;
import com.bidvault.repository.AddressRepository;
import com.bidvault.repository.AuctionRepository;
import com.bidvault.repository.NotificationRepository;
import com.bidvault.repository.PaymentMethodRepository;
import com.bidvault.repository.ProductRepository;
import com.bidvault.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedData(UserRepository users, AuctionRepository auctions, ProductRepository products,
                               NotificationRepository notifications, PaymentMethodRepository paymentMethods,
                               AddressRepository addresses) {
        return args -> {
            if (users.count() > 0) {
                return;
            }

            User demo = new User();
            demo.setName("Martina Aguila");
            demo.setEmail("demo@bidvault.com");
            demo.setPassword("123456");
            demo.setDocumentNumber("30123456");
            demo.setPhone("+54 11 5555-1818");
            demo.setCategory(Category.ORO);
            users.save(demo);

            Auction jewelry = auction("Joyeria Rosa", "Piezas verificadas con documentacion y seguro activo.",
                    LocalDate.now().plusDays(14), LocalTime.of(18, 30), Category.ORO,
                    "Av. Santa Fe 1860, CABA",
                    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80");
            Auction art = auction("Obras de arte", "Catalogo de pintura argentina y objetos de coleccion.",
                    LocalDate.now().plusDays(20), LocalTime.of(19, 0), Category.PLATA,
                    "Calle 1345, Rosario",
                    "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1200&q=80");
            Auction cars = auction("Automotores", "Vehiculos clasicos y deportivos con revision tecnica.",
                    LocalDate.now().plusDays(28), LocalTime.of(16, 0), Category.PLATINO,
                    "Ruta 8 Km 44, Pilar",
                    "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80");
            auctions.save(jewelry);
            auctions.save(art);
            auctions.save(cars);

            products.save(product(jewelry, "Anillo Oval cut", "Anillo de oro blanco con piedra central corte oval y certificado de autenticidad.", "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80", "5400.00", "540.00"));
            products.save(product(jewelry, "Reloj de lujo Acero y Oro", "Reloj automatico con caja mixta, excelente estado y estuche original.", "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80", "203400.00", "1800.00"));
            products.save(product(art, "Oleo clasico de jardin", "Oleo sobre tela con marco original y peritaje incluido.", "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80", "18200.00", "950.00"));
            products.save(product(cars, "Coupe deportiva 1972", "Unidad restaurada, verificacion mecanica aprobada y seguro vigente.", "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80", "75100.00", "2500.00"));

            Notification n = new Notification();
            n.setUser(demo);
            n.setTitle("Proxima subasta");
            n.setMessage("Joyeria Rosa abre el catalogo esta semana.");
            notifications.save(n);

            PaymentMethod card = new PaymentMethod();
            card.setUser(demo);
            card.setBrand("Visa");
            card.setLastFour("4242");
            card.setExpiration("08/29");
            card.setPreferred(true);
            paymentMethods.save(card);

            Address address = new Address();
            address.setUser(demo);
            address.setStreet("Calle 12345");
            address.setCity("CABA");
            address.setProvince("Buenos Aires");
            address.setPostalCode("C1000");
            address.setPreferred(true);
            addresses.save(address);
        };
    }

    private Auction auction(String title, String description, LocalDate date, LocalTime time, Category category,
                            String location, String imageUrl) {
        Auction auction = new Auction();
        auction.setTitle(title);
        auction.setDescription(description);
        auction.setDate(date);
        auction.setTime(time);
        auction.setStatus(AuctionStatus.ABIERTA);
        auction.setCategory(category);
        auction.setLocation(location);
        auction.setCapacity(80);
        auction.setHasDeposit(true);
        auction.setOwnSecurity(true);
        auction.setCoverImageUrl(imageUrl);
        return auction;
    }

    private Product product(Auction auction, String title, String description, String imageUrl, String price, String commission) {
        Product product = new Product();
        product.setAuction(auction);
        product.setTitle(title);
        product.setDescription(description);
        product.setImageUrl(imageUrl);
        product.setDocumentationUrl("https://example.com/catalogo/" + title.toLowerCase().replace(" ", "-") + ".pdf");
        product.setBasePrice(new BigDecimal(price));
        product.setCommission(new BigDecimal(commission));
        return product;
    }
}
