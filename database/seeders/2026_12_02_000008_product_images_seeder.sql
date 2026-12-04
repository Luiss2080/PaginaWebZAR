-- Seeder: product_images_seeder (18 registros)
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

INSERT INTO `product_images` (`id`, `product_id`, `image_url`, `sort_order`) VALUES (1,1,'/img/product-1.jpg',0),(2,1,'/img/cat-1.jpg',1),(3,2,'/img/product-2.jpg',0),(4,2,'/img/cat-2.jpg',1),(5,3,'/img/product-3.jpg',0),(6,3,'/img/cat-3.jpg',1),(7,4,'/img/product-4.jpg',0),(8,4,'/img/cat-4.jpg',1),(9,5,'/img/product-5.jpg',0),(10,5,'/img/cat-1.jpg',1),(11,6,'/img/product-6.jpg',0),(12,6,'/img/cat-2.jpg',1),(13,7,'/img/product-7.jpg',0),(14,7,'/img/cat-3.jpg',1),(15,8,'/img/product-8.jpg',0),(16,8,'/img/cat-4.jpg',1),(17,9,'/img/product-9.jpg',0),(18,9,'/img/cat-1.jpg',1);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
