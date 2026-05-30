package com.bidvault.controller;

import com.bidvault.dto.AuctionDtos.AuctionResponse;
import com.bidvault.dto.AuctionDtos.BidRequest;
import com.bidvault.dto.AuctionDtos.BidResponse;
import com.bidvault.dto.AuctionDtos.ProductResponse;
import com.bidvault.model.AuctionStatus;
import com.bidvault.model.Bid;
import com.bidvault.model.Notification;
import com.bidvault.model.Product;
import com.bidvault.model.User;
import com.bidvault.repository.AuctionRepository;
import com.bidvault.repository.BidRepository;
import com.bidvault.repository.NotificationRepository;
import com.bidvault.repository.ProductRepository;
import com.bidvault.repository.UserRepository;
import com.bidvault.service.MapperService;
import jakarta.validation.Valid;
import java.util.Comparator;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AuctionController {
    private final AuctionRepository auctions;
    private final ProductRepository products;
    private final BidRepository bids;
    private final UserRepository users;
    private final NotificationRepository notifications;
    private final MapperService mapper;

    public AuctionController(AuctionRepository auctions, ProductRepository products, BidRepository bids,
                             UserRepository users, NotificationRepository notifications, MapperService mapper) {
        this.auctions = auctions;
        this.products = products;
        this.bids = bids;
        this.users = users;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    @GetMapping("/auctions")
    public List<AuctionResponse> listAuctions(@RequestParam(required = false) String status) {
        if ("abierta".equalsIgnoreCase(status)) {
            return auctions.findByStatusOrderByDateAscTimeAsc(AuctionStatus.ABIERTA).stream().map(mapper::toAuction).toList();
        }
        return auctions.findAll().stream()
                .sorted(Comparator.comparing(a -> a.getDate().atTime(a.getTime())))
                .map(mapper::toAuction)
                .toList();
    }

    @GetMapping("/auctions/{id}")
    public AuctionResponse getAuction(@PathVariable Long id) {
        return mapper.toAuction(auctions.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subasta no encontrada")));
    }

    @GetMapping("/auctions/{id}/products")
    public List<ProductResponse> productsByAuction(@PathVariable Long id) {
        return products.findByAuctionIdOrderByBasePriceAsc(id).stream().map(mapper::toProduct).toList();
    }

    @GetMapping("/products")
    public List<ProductResponse> listProducts(@RequestParam(required = false, defaultValue = "") String q) {
        List<Product> result = q.isBlank()
                ? products.findAll()
                : products.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(q, q);
        return result.stream().map(mapper::toProduct).toList();
    }

    @GetMapping("/products/{id}")
    public ProductResponse getProduct(@PathVariable Long id) {
        return mapper.toProduct(products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado")));
    }

    @GetMapping("/products/{id}/bids")
    public List<BidResponse> productBids(@PathVariable Long id) {
        return bids.findByProductIdOrderByAmountDesc(id).stream().map(mapper::toBid).toList();
    }

    @PostMapping("/products/{id}/bids")
    @ResponseStatus(HttpStatus.CREATED)
    public BidResponse createBid(@PathVariable Long id, @Valid @RequestBody BidRequest request) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        User user = users.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (!product.isAvailable() || product.isSold()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La pieza no esta disponible");
        }
        var current = bids.findTopByProductIdOrderByAmountDesc(id).map(Bid::getAmount).orElse(product.getBasePrice());
        if (request.amount() == null || request.amount().compareTo(current) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La puja debe superar el precio actual");
        }
        Bid bid = new Bid();
        bid.setProduct(product);
        bid.setUser(user);
        bid.setAmount(request.amount());

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Puja registrada");
        notification.setMessage("Tu oferta por " + product.getTitle() + " fue registrada correctamente.");
        notifications.save(notification);

        return mapper.toBid(bids.save(bid));
    }
}
