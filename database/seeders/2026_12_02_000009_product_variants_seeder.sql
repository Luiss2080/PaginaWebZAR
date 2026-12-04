-- Seeder: product_variants_seeder (129 registros)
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

INSERT INTO `product_variants` (`id`, `product_id`, `size`, `color_name`, `color_hex`, `stock`) VALUES (1,1,'XS','Negro','#111111',10),(2,1,'XS','Blanco','#ffffff',10),(3,1,'XS','Camel','#b98a4b',10),(4,1,'S','Negro','#111111',10),(5,1,'S','Blanco','#ffffff',10),(6,1,'S','Camel','#b98a4b',10),(7,1,'M','Negro','#111111',10),(8,1,'M','Blanco','#ffffff',10),(9,1,'M','Camel','#b98a4b',10),(10,1,'L','Negro','#111111',10),(11,1,'L','Blanco','#ffffff',10),(12,1,'L','Camel','#b98a4b',10),(13,1,'XL','Negro','#111111',10),(14,1,'XL','Blanco','#ffffff',10),(15,1,'XL','Camel','#b98a4b',10),(16,2,'XS','Negro','#111111',10),(17,2,'XS','Blanco','#ffffff',10),(18,2,'XS','Camel','#b98a4b',10),(19,2,'S','Negro','#111111',10),(20,2,'S','Blanco','#ffffff',10),(21,2,'S','Camel','#b98a4b',10),(22,2,'M','Negro','#111111',10),(23,2,'M','Blanco','#ffffff',10),(24,2,'M','Camel','#b98a4b',10),(25,2,'L','Negro','#111111',10),(26,2,'L','Blanco','#ffffff',10),(27,2,'L','Camel','#b98a4b',10),(28,2,'XL','Negro','#111111',10),(29,2,'XL','Blanco','#ffffff',10),(30,2,'XL','Camel','#b98a4b',10),(31,3,'XS','Negro','#111111',10),(32,3,'XS','Blanco','#ffffff',10),(33,3,'XS','Camel','#b98a4b',10),(34,3,'S','Negro','#111111',10),(35,3,'S','Blanco','#ffffff',10),(36,3,'S','Camel','#b98a4b',10),(37,3,'M','Negro','#111111',10),(38,3,'M','Blanco','#ffffff',10),(39,3,'M','Camel','#b98a4b',10),(40,3,'L','Negro','#111111',10),(41,3,'L','Blanco','#ffffff',10),(42,3,'L','Camel','#b98a4b',10),(43,3,'XL','Negro','#111111',10),(44,3,'XL','Blanco','#ffffff',10),(45,3,'XL','Camel','#b98a4b',10),(46,4,'XS','Negro','#111111',10),(47,4,'XS','Blanco','#ffffff',10),(48,4,'XS','Camel','#b98a4b',10),(49,4,'S','Negro','#111111',10),(50,4,'S','Blanco','#ffffff',10),(51,4,'S','Camel','#b98a4b',10),(52,4,'M','Negro','#111111',10),(53,4,'M','Blanco','#ffffff',10),(54,4,'M','Camel','#b98a4b',10),(55,4,'L','Negro','#111111',10),(56,4,'L','Blanco','#ffffff',10),(57,4,'L','Camel','#b98a4b',10),(58,4,'XL','Negro','#111111',10),(59,4,'XL','Blanco','#ffffff',10),(60,4,'XL','Camel','#b98a4b',10),(61,5,'XS','Negro','#111111',10),(62,5,'XS','Blanco','#ffffff',10),(63,5,'XS','Camel','#b98a4b',10),(64,5,'S','Negro','#111111',10),(65,5,'S','Blanco','#ffffff',10),(66,5,'S','Camel','#b98a4b',10),(67,5,'M','Negro','#111111',10),(68,5,'M','Blanco','#ffffff',10),(69,5,'M','Camel','#b98a4b',10),(70,5,'L','Negro','#111111',10),(71,5,'L','Blanco','#ffffff',10),(72,5,'L','Camel','#b98a4b',10),(73,5,'XL','Negro','#111111',10),(74,5,'XL','Blanco','#ffffff',10),(75,5,'XL','Camel','#b98a4b',10),(76,6,'XS','Negro','#111111',10),(77,6,'XS','Blanco','#ffffff',10),(78,6,'XS','Camel','#b98a4b',10),(79,6,'S','Negro','#111111',10),(80,6,'S','Blanco','#ffffff',10),(81,6,'S','Camel','#b98a4b',10),(82,6,'M','Negro','#111111',10),(83,6,'M','Blanco','#ffffff',10),(84,6,'M','Camel','#b98a4b',10),(85,6,'L','Negro','#111111',10),(86,6,'L','Blanco','#ffffff',10),(87,6,'L','Camel','#b98a4b',10),(88,6,'XL','Negro','#111111',10),(89,6,'XL','Blanco','#ffffff',10),(90,6,'XL','Camel','#b98a4b',10),(91,7,'38','Negro','#111111',10),(92,7,'38','Blanco','#ffffff',10),(93,7,'38','Camel','#b98a4b',10),(94,7,'39','Negro','#111111',10),(95,7,'39','Blanco','#ffffff',10),(96,7,'39','Camel','#b98a4b',10),(97,7,'40','Negro','#111111',10),(98,7,'40','Blanco','#ffffff',10),(99,7,'40','Camel','#b98a4b',10),(100,7,'41','Negro','#111111',10),(101,7,'41','Blanco','#ffffff',10),(102,7,'41','Camel','#b98a4b',10),(103,7,'42','Negro','#111111',10),(104,7,'42','Blanco','#ffffff',10),(105,7,'42','Camel','#b98a4b',10),(106,7,'43','Negro','#111111',10),(107,7,'43','Blanco','#ffffff',10),(108,7,'43','Camel','#b98a4b',10),(109,7,'44','Negro','#111111',10),(110,7,'44','Blanco','#ffffff',10),(111,7,'44','Camel','#b98a4b',10),(112,8,'XS','Negro','#111111',10),(113,8,'XS','Blanco','#ffffff',10),(114,8,'XS','Camel','#b98a4b',10),(115,8,'S','Negro','#111111',10),(116,8,'S','Blanco','#ffffff',10),(117,8,'S','Camel','#b98a4b',10),(118,8,'M','Negro','#111111',10),(119,8,'M','Blanco','#ffffff',10),(120,8,'M','Camel','#b98a4b',10),(121,8,'L','Negro','#111111',10),(122,8,'L','Blanco','#ffffff',10),(123,8,'L','Camel','#b98a4b',10),(124,8,'XL','Negro','#111111',10),(125,8,'XL','Blanco','#ffffff',10),(126,8,'XL','Camel','#b98a4b',10),(127,9,'Única','Negro','#111111',10),(128,9,'Única','Blanco','#ffffff',10),(129,9,'Única','Camel','#b98a4b',10);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
