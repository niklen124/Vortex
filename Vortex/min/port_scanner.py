import socket
import sys
import threading
from datetime import datetime

# --- Variables Globales ---
# Utilisé pour compter les ports ouverts par les threads
ports_ouverts = 0 
# Utilisation d'un lock pour s'assurer que l'impression est propre (un thread à la fois)
print_lock = threading.Lock() 

# ---------------------------------------------
# FONCTION CLÉ : Le travail que chaque thread va effectuer
# ---------------------------------------------
def scanner_port(ip_cible, port, timeout_connexion):
    global ports_ouverts
    
    # 4. Créer et configurer le socket pour ce port
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout_connexion)

    try:
        # 5. Tenter la connexion
        resultat = s.connect_ex((ip_cible, port))

        # 6. Afficher le résultat si le port est ouvert
        if resultat == 0:
            # Sécuriser l'accès à la sortie console
            with print_lock:
                try:
                    # Tenter d'obtenir le nom du service si connu (pour l'affichage)
                    service = socket.getservbyport(port, 'tcp')
                except OSError:
                    service = "Inconnu"

                print(f"[OUVERT] Port {port:4} - Service : {service}")
                ports_ouverts += 1

    except Exception as e:
        # Gestion des erreurs de socket imprévues
        with print_lock:
            # On n'affiche pas l'erreur dans la version finale pour un output propre
            pass 
    finally:
        s.close()

# ---------------------------------------------
# LOGIQUE PRINCIPALE DU SCRIPT
# ---------------------------------------------

if __name__ == "__main__":
    # --- Début du Scan ---

    # 1. Obtenir et valider la cible
    try:
        cible = input("Entrez l'hôte cible (IP ou nom de domaine) : ")
        ip_cible = socket.gethostbyname(cible)

    except socket.gaierror:
        print(f"\n[ERREUR] Nom d'hôte '{cible}' introuvable.")
        sys.exit()

    print("-" * 50)
    print(f"Scanning de la cible : {ip_cible}")
    print(f"Heure de début : {datetime.now().strftime('%H:%M:%S')}")
    print("-" * 50)

    # 2. Définir les paramètres du scan
    port_min = 1
    port_max = 8100 
    # Le timeout peut être plus court avec le multithreading, testez 0.5s ou 1s
    timeout_connexion = 1.0 

    # 3. Préparer les threads
    threads = []
    
    # Boucle de scan pour créer et lancer les threads
    for port in range(port_min, port_max + 1):
        # Créer un thread pour chaque port
        thread = threading.Thread(
            target=scanner_port, 
            args=(ip_cible, port, timeout_connexion)
        )
        threads.append(thread)
        thread.start()

    # Attendre la fin de tous les threads pour s'assurer que le scan est complet
    for thread in threads:
        thread.join()

    # --- Fin du Scan ---
    print("-" * 50)
    if ports_ouverts == 0:
        print(f"Aucun port ouvert trouvé entre {port_min} et {port_max}.")
    else:
        print(f"Scan terminé. {ports_ouverts} ports ouverts trouvés.")
    print("-" * 50)