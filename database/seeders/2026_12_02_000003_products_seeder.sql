-- Seeder: products_seeder (9 registros)
-- Base: multishop_db
SET FOREIGN_KEY_CHECKS=0;
SET NAMES utf8mb4;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT INTO `products` (`id`, `name`, `slug`, `description`, `short_description`, `price`, `sale_price`, `sku`, `stock_quantity`, `category_id`, `image`, `gallery`, `is_featured`, `is_active`, `weight`, `dimensions`, `created_at`, `updated_at`, `brand_id`, `is_new`) VALUES (1,'Vestido Elegante Negro','vestido-elegante-negro','Hermoso vestido negro perfecto para ocasiones especiales','Vestido negro elegante',129.99,99.99,'VES001',25,1,'product-1.jpg',NULL,1,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',1,1),(2,'Camiseta Básica Blanca','camiseta-basica-blanca','Camiseta básica de algodón 100% en color blanco','Camiseta básica blanca',24.99,NULL,'CAM001',50,2,'product-2.jpg',NULL,0,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',4,0),(3,'Jeans Clásicos Azules','jeans-clasicos-azules','Jeans de mezclilla clásicos en tono azul','Jeans azules clásicos',79.99,59.99,'JEA001',30,3,'product-3.jpg',NULL,1,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',1,1),(4,'Traje de Baño Deportivo','traje-bano-deportivo','Traje de baño ideal para natación y deportes acuáticos','Traje de baño deportivo',49.99,NULL,'NAT001',20,4,'product-4.jpg',NULL,0,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',3,0),(5,'Pijama Cómoda','pijama-comoda','Pijama súper cómoda para un descanso perfecto','Pijama cómoda',39.99,29.99,'PIJ001',35,5,'product-5.jpg',NULL,0,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',4,0),(6,'Leggings Deportivos','leggings-deportivos','Leggings perfectos para ejercicio y yoga','Leggings deportivos',34.99,NULL,'DEP001',40,6,'product-6.jpg',NULL,1,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',2,1),(7,'Zapatillas Casuales','zapatillas-casuales','Zapatillas cómodas para uso diario','Zapatillas casuales',89.99,69.99,'ZAP001',15,7,'product-7.jpg',NULL,0,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',3,0),(8,'Chaqueta de Invierno','chaqueta-invierno','Chaqueta cálida perfecta para el invierno','Chaqueta de invierno',149.99,119.99,'CHA001',12,8,'product-8.jpg',NULL,1,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',1,1),(9,'Bolso Elegante','bolso-elegante','Bolso elegante perfecto para cualquier ocasión','Bolso elegante',79.99,NULL,'ACC001',18,9,'product-9.jpg',NULL,0,1,NULL,NULL,'2026-08-20 17:18:18','2026-09-14 14:47:46',1,0);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
