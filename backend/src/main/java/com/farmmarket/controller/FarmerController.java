package com.farmmarket.controller;

import com.farmmarket.dto.ProductRequest;
import com.farmmarket.entity.*;
import com.farmmarket.repository.*;
import com.farmmarket.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/farmer")
@RequiredArgsConstructor
public class FarmerController {
    private final UserRepository userRepo;
    private final ProductRepository productRepo;
    private final OrderRepository orderRepo;
    private final OrderService orderService;

    private User me(Authentication a) {
        return userRepo.findByEmail(a.getName()).orElseThrow();
    }

    @GetMapping("/products")
    public List<Product> myProducts(Authentication a) {
        return productRepo.findByFarmerIdOrderByIdDesc(me(a).getId());
    }

    @PostMapping("/products")
    public Product add(@Valid @RequestBody ProductRequest r, Authentication a) {
        Product p = new Product();
        p.setFarmer(me(a));
        p.setHarvestDate(LocalDate.now());
        return productRepo.save(fill(p, r));
    }

    @PutMapping("/products/{id}")
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest r, Authentication a) {
        Product p = owned(id, a);
        return productRepo.save(fill(p, r));
    }

    @DeleteMapping("/products/{id}")
    public void delete(@PathVariable Long id, Authentication a) {
        productRepo.delete(owned(id, a));
    }

    @GetMapping("/orders")
    public List<Order> orders(Authentication a) {
        return orderRepo.findForFarmer(me(a).getId());
    }

    @PutMapping("/orders/{id}/status")
    public Order status(@PathVariable Long id, @RequestParam OrderStatus status, Authentication a) {
        return orderService.updateStatus(id, status, me(a));
    }

    private Product owned(Long id, Authentication a) {
        Product p = productRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        if (!p.getFarmer().getId().equals(me(a).getId()))
            throw new IllegalStateException("Not your product");
        return p;
    }

    private Product fill(Product p, ProductRequest r) {
        p.setName(r.name());
        p.setCategory(r.category() == null ? "Other" : r.category());
        p.setPricePerKg(r.pricePerKg());
        p.setStockKg(r.stockKg());
        p.setImageUrl(r.imageUrl());
        return p;
    }
}
