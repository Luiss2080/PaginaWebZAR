-- Seeder: orders_seeder (2 registros)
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

INSERT INTO `orders` (`id`, `user_id`, `order_number`, `status`, `total_amount`, `shipping_amount`, `tax_amount`, `discount_amount`, `billing_address`, `shipping_address`, `payment_method`, `payment_status`, `notes`, `created_at`, `updated_at`) VALUES (1,1,'ZR-20260914-623F8','pending',119.98,0.00,0.00,0.00,'{\"nombre\":\"Ana Garcia\",\"direccion\":\"Calle Mayor 1\",\"ciudad\":\"Madrid\",\"codigoPostal\":\"28001\",\"pais\":\"Espana\",\"telefono\":\"\"}','{\"nombre\":\"Ana Garcia\",\"direccion\":\"Calle Mayor 1\",\"ciudad\":\"Madrid\",\"codigoPostal\":\"28001\",\"pais\":\"Espana\",\"telefono\":\"\"}','tarjeta','pending',NULL,'2026-09-14 14:57:21','2026-09-14 14:57:21'),(2,1,'ZR-20260914-CF7B4','pending',149.98,0.00,0.00,0.00,'{\"nombre\":\"Ana García\",\"direccion\":\"Calle Mayor 1\",\"ciudad\":\"Madrid\",\"codigoPostal\":\"28001\",\"pais\":\"España\",\"telefono\":\"\"}','{\"nombre\":\"Ana García\",\"direccion\":\"Calle Mayor 1\",\"ciudad\":\"Madrid\",\"codigoPostal\":\"28001\",\"pais\":\"España\",\"telefono\":\"\"}','tarjeta','pending',NULL,'2026-09-14 15:23:50','2026-09-14 15:23:50');
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
