package com.farmmarket.controller;

import com.farmmarket.entity.Product;
import com.farmmarket.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {
    private final ProductRepository productRepo;

    @GetMapping
    public Page<Product> list(@RequestParam(defaultValue = "") String search,
                              @RequestParam(defaultValue = "") String category,
                              @RequestParam(defaultValue = "0") int page,
                              @RequestParam(defaultValue = "8") int size) {
        return productRepo.search(search, category, PageRequest.of(page, size, Sort.by("id").descending()));
    }

    @GetMapping("/{id}")
    public Product get(@PathVariable Long id) {
        return productRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found"));
    }
}
