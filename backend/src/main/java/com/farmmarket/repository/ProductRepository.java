package com.farmmarket.repository;

import com.farmmarket.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("select p from Product p where p.stockKg > 0 " +
           "and lower(p.name) like lower(concat('%', :search, '%')) " +
           "and (:category = '' or p.category = :category)")
    Page<Product> search(@Param("search") String search, @Param("category") String category, Pageable pageable);

    List<Product> findByFarmerIdOrderByIdDesc(Long farmerId);
}
