package com.farmmarket.dto;

import java.util.List;

public record OrderRequest(List<Item> items) {
    public record Item(Long productId, double quantity) {}
}
