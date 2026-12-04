package com.farmmarket.repository;

import com.farmmarket.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByBuyerIdOrderByIdDesc(Long buyerId);

    @Query("select distinct o from Order o join o.items i where i.product.farmer.id = :farmerId order by o.id desc")
    List<Order> findForFarmer(@Param("farmerId") Long farmerId);
}
