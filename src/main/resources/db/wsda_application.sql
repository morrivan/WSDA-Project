-- MySQL dump 10.13  Distrib 9.5.0, for Linux (aarch64)
--
-- Host: localhost    Database: wsda_application
-- ------------------------------------------------------
-- Server version	9.5.0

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

--
-- Current Database: `wsda_application`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `wsda_application` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `wsda_application`;

--
-- Table structure for table `beverage_supply_requirements`
--

DROP TABLE IF EXISTS `beverage_supply_requirements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `beverage_supply_requirements` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quantity_to_reduce` int NOT NULL,
  `beverage_id` bigint NOT NULL,
  `supply_type_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK8x0rujda49fkirejl6k2u408t` (`beverage_id`),
  KEY `FK9rcqnf8k8eax839820f2inwl8` (`supply_type_id`),
  CONSTRAINT `FK8x0rujda49fkirejl6k2u408t` FOREIGN KEY (`beverage_id`) REFERENCES `beverages` (`id`),
  CONSTRAINT `FK9rcqnf8k8eax839820f2inwl8` FOREIGN KEY (`supply_type_id`) REFERENCES `supply_types` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `beverage_supply_requirements`
--

LOCK TABLES `beverage_supply_requirements` WRITE;
/*!40000 ALTER TABLE `beverage_supply_requirements` DISABLE KEYS */;
INSERT INTO `beverage_supply_requirements` VALUES (1,3,1,2),(2,2,1,1),(3,1,1,6),(4,3,2,2),(5,3,2,1),(6,1,2,6),(7,3,3,2),(8,5,3,3),(9,1,3,6),(10,8,4,3),(11,1,4,6),(12,3,5,2),(13,3,5,3),(14,1,5,6),(15,3,6,2),(16,1,6,3),(17,3,6,1),(18,1,6,6),(19,5,7,4),(20,3,7,3),(21,3,7,1),(22,1,7,6),(23,3,8,2),(24,3,8,4),(25,3,8,1),(26,1,8,6);
/*!40000 ALTER TABLE `beverage_supply_requirements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `beverages`
--

DROP TABLE IF EXISTS `beverages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `beverages` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dispensing_time` int DEFAULT NULL,
  `icon` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `beverages`
--

LOCK TABLES `beverages` WRITE;
/*!40000 ALTER TABLE `beverages` DISABLE KEYS */;
INSERT INTO `beverages` VALUES (1,10000,'coffee','Caffè Espresso',0.40),(2,15000,'coffee','Caffè Lungo',0.40),(3,15000,'coffee','Cappuccino',0.60),(4,10000,'milk','Latte',0.30),(5,12000,'milk','Caffè Latte',0.60),(6,12000,'coffee','Caffè Macchiato',0.60),(7,10000,'choco','Cioccolata Calda',0.50),(8,15000,'choco','Caffè con Cioccolata',0.60);
/*!40000 ALTER TABLE `beverages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` varchar(10) NOT NULL,
  `connected_at` datetime(6) DEFAULT NULL,
  `credito` decimal(10,2) NOT NULL,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `surname` varchar(255) NOT NULL,
  `connected_distributor_id` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKrfbvkrffamfql7cjmen8v976v` (`email`),
  KEY `FK6xg55jipvxws989vb75yd9ve2` (`connected_distributor_id`),
  CONSTRAINT `FK6xg55jipvxws989vb75yd9ve2` FOREIGN KEY (`connected_distributor_id`) REFERENCES `distributors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES ('C001',NULL,77.20,'mario.rossi@unipa.it','Mario','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','Rossi',NULL),('C002',NULL,20.00,'luca.neri@unipa.it','Luca','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','Neri',NULL),('C003',NULL,0.00,'giulio.gialli@unipa.it','Giulio','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','Gialli',NULL);
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `distributor_supplies`
--

DROP TABLE IF EXISTS `distributor_supplies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `distributor_supplies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `level` int NOT NULL,
  `distributor_id` varchar(10) NOT NULL,
  `supply_type_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKnvgvt5xc03okpcb7q6m7e409k` (`distributor_id`,`supply_type_id`),
  KEY `FK3hb6wx5vcehsw6u4ropes0phs` (`supply_type_id`),
  CONSTRAINT `FK3hb6wx5vcehsw6u4ropes0phs` FOREIGN KEY (`supply_type_id`) REFERENCES `supply_types` (`id`),
  CONSTRAINT `FKkwbsccak2wl4xjqu2h4tamnbj` FOREIGN KEY (`distributor_id`) REFERENCES `distributors` (`id`),
  CONSTRAINT `distributor_supplies_chk_1` CHECK (((`level` <= 100) and (`level` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `distributor_supplies`
--

LOCK TABLES `distributor_supplies` WRITE;
/*!40000 ALTER TABLE `distributor_supplies` DISABLE KEYS */;
INSERT INTO `distributor_supplies` VALUES (1,100,'D001',1),(2,100,'D001',2),(3,100,'D001',3),(4,100,'D001',4),(5,100,'D001',5),(6,100,'D001',6),(7,97,'D002',1),(8,94,'D002',2),(9,94,'D002',3),(10,100,'D002',4),(11,96,'D002',5),(12,98,'D002',6),(13,97,'D003',1),(14,94,'D003',2),(15,95,'D003',3),(16,100,'D003',4),(17,96,'D003',5),(18,98,'D003',6),(25,100,'D004',1),(26,100,'D004',2),(27,100,'D004',3),(28,100,'D004',4),(29,100,'D004',5),(30,100,'D004',6),(49,100,'D005',1),(50,100,'D005',2),(51,100,'D005',3),(52,100,'D005',4),(53,100,'D005',5),(54,100,'D005',6);
/*!40000 ALTER TABLE `distributor_supplies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `distributors`
--

DROP TABLE IF EXISTS `distributors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `distributors` (
  `id` varchar(10) NOT NULL,
  `last_connection` datetime(6) DEFAULT NULL,
  `location` varchar(255) NOT NULL,
  `status` enum('ACTIVE','FAULT','INACTIVE','SUSPENDED') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `distributors`
--

LOCK TABLES `distributors` WRITE;
/*!40000 ALTER TABLE `distributors` DISABLE KEYS */;
INSERT INTO `distributors` VALUES ('D001','2025-12-23 11:56:01.833701','Edificio 6 - Terzo Piano','ACTIVE'),('D002','2025-12-23 11:56:54.885389','Edificio 8 - Primo Piano Scala F','ACTIVE'),('D003','2025-12-23 11:57:18.094958','Edificio 9 - Piano Terra','ACTIVE'),('D004','2025-12-23 13:10:37.310061','Edificio 19 - Piano Terra','ACTIVE'),('D005','2026-01-16 18:58:15.989460','Edificio 7 - Piano Terra','ACTIVE');
/*!40000 ALTER TABLE `distributors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `faults`
--

DROP TABLE IF EXISTS `faults`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `faults` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `description` varchar(500) NOT NULL,
  `resolved` bit(1) NOT NULL,
  `timestamp` datetime(6) NOT NULL,
  `type` varchar(255) NOT NULL,
  `distributor_id` varchar(10) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK35hu671o2q4b2d0p9wa1tdsed` (`distributor_id`),
  CONSTRAINT `FK35hu671o2q4b2d0p9wa1tdsed` FOREIGN KEY (`distributor_id`) REFERENCES `distributors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `faults`
--

LOCK TABLES `faults` WRITE;
/*!40000 ALTER TABLE `faults` DISABLE KEYS */;
/*!40000 ALTER TABLE `faults` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `managers`
--

DROP TABLE IF EXISTS `managers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `managers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `surname` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK9t1pttj95csyjl4it8lxgl7jj` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `managers`
--

LOCK TABLES `managers` WRITE;
/*!40000 ALTER TABLE `managers` DISABLE KEYS */;
INSERT INTO `managers` VALUES (1,'manager@unipa.it','Sandro','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','Rossini');
/*!40000 ALTER TABLE `managers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchases`
--

DROP TABLE IF EXISTS `purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchases` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `price` decimal(10,2) NOT NULL,
  `sugar_amount` int NOT NULL,
  `timestamp` datetime(6) NOT NULL,
  `beverage_id` bigint NOT NULL,
  `customer_id` varchar(10) NOT NULL,
  `distributor_id` varchar(10) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKh3c7b9a8a38pw0snebgk9dunu` (`beverage_id`),
  KEY `FK9q5yt0n9s4ube31bxfamhir44` (`customer_id`),
  KEY `FK8ji1s806ije55c9xm5jfoegq2` (`distributor_id`),
  CONSTRAINT `FK8ji1s806ije55c9xm5jfoegq2` FOREIGN KEY (`distributor_id`) REFERENCES `distributors` (`id`),
  CONSTRAINT `FK9q5yt0n9s4ube31bxfamhir44` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `FKh3c7b9a8a38pw0snebgk9dunu` FOREIGN KEY (`beverage_id`) REFERENCES `beverages` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchases`
--

LOCK TABLES `purchases` WRITE;
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` VALUES (1,0.60,2,'2025-12-23 22:20:59.888519',6,'C001','D001'),(2,0.60,1,'2025-12-23 22:29:17.797045',8,'C001','D001'),(3,0.40,0,'2025-12-23 22:30:27.696902',2,'C001','D001'),(4,0.60,1,'2025-12-24 16:04:37.113707',5,'C001','D001'),(5,0.60,2,'2025-12-24 17:08:28.256867',3,'C001','D001'),(6,0.40,2,'2025-12-24 17:08:55.201764',1,'C001','D001'),(7,0.40,0,'2025-12-24 17:09:18.495593',1,'C001','D001'),(8,0.60,5,'2025-12-24 17:09:40.356816',6,'C001','D001'),(9,0.40,5,'2025-12-24 17:10:54.619834',2,'C001','D001'),(10,0.40,5,'2025-12-24 17:11:21.138322',2,'C001','D001'),(11,0.40,5,'2025-12-24 17:11:44.728744',2,'C001','D001'),(12,0.40,5,'2025-12-24 17:12:15.240583',2,'C001','D001'),(13,0.40,5,'2025-12-24 17:12:48.720900',2,'C001','D001'),(14,0.40,5,'2025-12-24 17:13:07.073021',2,'C001','D001'),(15,0.40,5,'2025-12-24 17:13:25.753813',2,'C001','D001'),(16,0.40,5,'2025-12-24 17:14:06.491825',2,'C001','D001'),(17,0.40,5,'2025-12-24 17:14:38.855575',2,'C001','D001'),(18,0.40,5,'2025-12-24 17:15:02.676907',2,'C001','D001'),(19,0.40,5,'2025-12-24 17:15:20.952170',2,'C001','D001'),(20,0.40,5,'2025-12-24 17:15:42.976891',2,'C001','D001'),(21,0.40,5,'2025-12-24 17:16:02.004795',2,'C001','D001'),(22,0.40,5,'2025-12-24 17:16:35.544934',2,'C001','D001'),(23,0.40,5,'2025-12-24 17:17:03.293691',2,'C001','D001'),(24,0.40,5,'2025-12-24 17:17:29.533304',2,'C001','D001'),(25,0.40,5,'2025-12-24 17:17:59.578437',2,'C001','D001'),(26,0.40,5,'2025-12-24 17:18:19.058928',2,'C001','D001'),(27,0.40,1,'2025-12-24 17:18:45.251239',2,'C001','D001'),(28,0.40,0,'2025-12-24 17:20:02.672434',2,'C001','D001'),(29,0.60,2,'2026-01-06 17:54:52.545807',3,'C001','D002'),(30,0.40,2,'2026-01-09 12:33:02.519782',2,'C001','D003'),(31,0.60,2,'2026-01-09 12:33:31.927498',3,'C001','D003'),(32,0.50,0,'2026-01-13 14:17:15.559557',7,'C001','D001'),(33,0.60,2,'2026-01-15 17:15:30.182446',6,'C001','D002');
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supply_types`
--

DROP TABLE IF EXISTS `supply_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `supply_types` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `icon` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supply_types`
--

LOCK TABLES `supply_types` WRITE;
/*!40000 ALTER TABLE `supply_types` DISABLE KEYS */;
INSERT INTO `supply_types` VALUES (1,'water','Acqua'),(2,'coffee','Caffè'),(3,'milk','Latte'),(4,'choco','Cioccolato'),(5,'sugar','Zucchero'),(6,'cup','Bicchieri');
/*!40000 ALTER TABLE `supply_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `technicians`
--

DROP TABLE IF EXISTS `technicians`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `technicians` (
  `id` varchar(10) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  `surname` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK9miamdt1dkijdehwsr5kc4mgp` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `technicians`
--

LOCK TABLES `technicians` WRITE;
/*!40000 ALTER TABLE `technicians` DISABLE KEYS */;
INSERT INTO `technicians` VALUES ('T001','2025-12-23 20:55:32.967739','tech01@unipa.it','Filippo','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','3317845930','Scuri'),('T002','2025-12-23 21:11:52.226815','tech02@unipa.it','Enzo','$2a$10$ZotQUIGDpZ78H9FcPB0SjO2c0p549IC7EbaV9iyTTh7Bn9j1w0Jjq','3890103883','Franchi');
/*!40000 ALTER TABLE `technicians` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-01-17 18:10:15
