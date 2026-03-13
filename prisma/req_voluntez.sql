-- USER****************************************************************************************************
-- Création d'un utilisateur
INSERT INTO User (email, password, firstname, lastname, status, role)
VALUES ('john.doe@example.com', 'hashed_password', 'John', 'Doe', 'PENDING_EMAIL', 'VOLUNTEER');
-- Sélectionner tous les utilisateurs :
SELECT * FROM User;
-- Mettre à jour le statut d'un utilisateur :
UPDATE User
SET status = 'VALIDATED_EMAIL'
WHERE id = 1;
-- Supprimer un utilisateur :
DELETE FROM User
WHERE id = 1;

-- Table Event****************************************************************************************************
-- Insertion d'un événement :
INSERT INTO Event (title, participants_max, status, start, end, address, city, zip, association_id)
VALUES ('Community Clean-Up', 50, 'COMING_SOON', '2024-05-01', '2024-05-02', '123 Main St', 'Cityville', 12345, 1);
-- Sélectionner tous les événements :
SELECT * FROM Event;
-- Mettre à jour le statut d'un événement :
UPDATE Event
SET status = 'FINISHED'
WHERE id = 1;
-- Supprimer un événement :
DELETE FROM Event
WHERE id = 1;
-- Requête pour mettre à jour un événement
UPDATE Event
SET status = 'FINISHED'
WHERE id = 2;
-- Récupérer les événements d'une association
SELECT * FROM Event WHERE association_id = 1;

-- Table Task************************************************************************************************
-- Insertion d'une tâche :
INSERT INTO Task (name, description, event_id, skills)
VALUES ('CLEANING', 'Clean all surfaces', 2, 'CLEAN_SURFACES');
-- Sélectionner toutes les tâches d'un événement :
SELECT * FROM Task
WHERE event_id = 2;
-- Mettre à jour une tâche :
UPDATE Task
SET description = 'Sort waste properly'
WHERE id = 3;
-- Supprimer une tâche :
DELETE FROM Task
WHERE id = 3;
-- Mettre à jour le statut d'une tâche
UPDATE Task SET status = 'DONE' WHERE id = 1;
-- Liste des tâches d'un événement
SELECT * FROM Task
WHERE event_id = 3;

-- Association****************************************************************************************************
-- Insertion d'une association :
INSERT INTO Association (name, siren, email, address, city, zip, status)
VALUES ('Helping Hands', 123456789, 'contact@helpinghands.org', '456 Charity St', 'Charitytown', 54321, 'PENDING');
-- Sélectionner toutes les associations :
SELECT * FROM Association;
-- Mettre à jour le statut d'une association :
UPDATE Association
SET status = 'VALIDATED'
WHERE id = 2;
-- Supprimer une association :
DELETE FROM Association WHERE id = 1;

-- Table Notification****************************************************************************************************
-- Insertion d'une notification :
INSERT INTO Notification (type, status, content, user_id, relation_id, relation_type)
VALUES ('EVENT', 'PENDING', 'You have a new event', 1, 2, 'EVENT');
-- Sélectionner toutes les notifications d'un utilisateur :
SELECT * FROM Notification WHERE user_id = 1;
-- Mettre à jour une notification :
UPDATE Notification
SET status = 'VALIDATED'
WHERE id = 3;
-- Supprimer une notification :
DELETE FROM Notification WHERE id = 5;
-- Supprimer une notification pour un utilisateur
DELETE FROM Notification
WHERE user_id = 3 AND id = 7;

-- Table UserHasAssociation****************************************************************************************************
-- Ajouter un utilisateur à une association :
INSERT INTO UserHasAssociation (user_id, association_id, role, status)
VALUES (1, 2, 'MEMBER', 'ACCEPTED');
-- Sélectionner les associations d'un utilisateur :
SELECT * FROM UserHasAssociation WHERE user_id = 1;
-- Mettre à jour le rôle dans une association :
UPDATE UserHasAssociation
SET role = 'ADMIN'
WHERE user_id = 1 AND association_id = 2;
-- Supprimer un utilisateur d'une association :
DELETE FROM UserHasAssociation
WHERE user_id = 1 AND association_id = 2;
-- Ajouter un utilisateur à une association
INSERT INTO UserHasAssociation (user_id, association_id, role, status)
VALUES (1, 2, 'MEMBER', 'ACCEPTED');

-- Table UserHasTask****************************************************************************************************
-- Ajouter un utilisateur à une tâche :
INSERT INTO UserHasTask (user_id, task_id, status, medal)
VALUES (1, 3, 'IN_PROGRESS', 'NONE');
-- Sélectionner les tâches d'un utilisateur :
SELECT * FROM UserHasTask WHERE user_id = 1;
-- Mettre à jour le statut d'une tâche utilisateur :
UPDATE UserHasTask
SET status = 'FINISHED'
WHERE user_id = 1 AND task_id = 3;
-- Supprimer un utilisateur d'une tâche :
DELETE FROM UserHasTask
WHERE user_id = 1 AND task_id = 3;

-- Table UserEvent****************************************************************************************************
-- Ajouter un utilisateur à un événement :
INSERT INTO UserEvent (user_id, event_id, status, role, participation_validation)
VALUES (1, 2, 'COMING_SOON', 'VOLUNTEER', TRUE);
-- Sélectionner les événements d'un utilisateur :
SELECT * FROM UserEvent WHERE user_id = 1;
-- Mettre à jour le rôle d'un utilisateur dans un événement :
UPDATE UserEvent
SET role = 'ORGANIZER'
WHERE user_id = 1 AND event_id = 2;
-- Supprimer un utilisateur d'un événement :
DELETE FROM UserEvent
WHERE user_id = 1 AND event_id = 2;

-- Liste des utilisateurs inscrits à un événement
SELECT u.firstname, u.lastname
FROM User u
JOIN UserEvent ue ON u.id = ue.user_id
WHERE ue.event_id = 10;
