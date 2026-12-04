-- Seeder: categories_seeder (9 registros)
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

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `parent_id`, `is_active`, `created_at`, `updated_at`) VALUES (1,'Vestidos','vestidos','Vestidos para todas las ocasiones',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(2,'Camisetas','camisetas','Camisetas cómodas y modernas',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(3,'Jeans','jeans','Jeans de alta calidad',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(4,'Natación','natacion','Ropa para actividades acuáticas',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(5,'Ropa para Dormir','ropa-dormir','Pijamas y ropa de descanso',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(6,'Ropa Deportiva','ropa-deportiva','Ropa para ejercicio y deporte',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(7,'Zapatos','zapatos','Calzado para toda la familia',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(8,'Chaquetas','chaquetas','Chaquetas y abrigos',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18'),(9,'Accesorios','accesorios','Complementos y accesorios de moda',NULL,NULL,1,'2026-08-20 17:18:18','2026-08-20 17:18:18');
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
