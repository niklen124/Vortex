import socket
import sys
import threading
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- Initialisation de l'Application Flask ---
app = Flask(__name__)
# Autorise les requêtes cross-origin de n'importe où (y compris votre React sur un autre port)
CORS(app) 

# --- Paramètres de scan ---
TIMEOUT = 1.0 # Timeout en secondes

# ---------------------------------------------
# FONCTION CLÉ : Le travail que chaque thread va effectuer
# ---------------------------------------------
def scanner_port(ip_cible, port, resultats):
    """Tente de se connecter au port spécifié et ajoute le résultat à la liste."""
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(TIMEOUT)

    try:
        resultat_connexion = s.connect_ex((ip_cible, port))

        if resultat_connexion == 0:
            try:
                service = socket.getservbyport(port, 'tcp')
            except OSError:
                service = "Inconnu"
            
            # Ajouter le port ouvert à la liste des résultats
            resultats.append({
                'port': port,
                'service': service
            })
    finally:
        s.close()

# ---------------------------------------------
# Route de l'API pour lancer le scan
# ---------------------------------------------
@app.route('/scan', methods=['POST'])
def scan_target():
    # 1. Récupérer les données du format JSON envoyé par le frontend React
    data = request.get_json()
    if not data:
        return jsonify({"statut": "erreur", "message": "Aucune donnée JSON reçue."}), 400

    # 2. Extraire les paramètres de la requête JSON
    cible = data.get('cible')
    port_min = int(data.get('port_min', 1))
    port_max = int(data.get('port_max', 1024))
    
    if not cible:
        return jsonify({"statut": "erreur", "message": "La cible est requise."}), 400
    
    # 3. Validation et Résolution d'IP
    try:
        ip_cible = socket.gethostbyname(cible)
    except socket.gaierror:
        return jsonify({
            'statut': 'erreur', 
            'message': f"Nom d'hôte '{cible}' introuvable ou invalide."
        })

    # 4. Préparation et Lancement du Scan Multi-threadé
    threads = []
    resultats_scan = [] # Liste partagée pour collecter les résultats des threads

    # Limiter la plage de scan pour des raisons de performance web
    if port_max - port_min > 10000:
         return jsonify({"statut": "erreur", "message": "Plage de ports trop grande (max 10000). Veuillez affiner le scan."}), 400

    for port in range(port_min, port_max + 1):
        # Création et lancement du thread
        thread = threading.Thread(
            target=scanner_port, 
            args=(ip_cible, port, resultats_scan)
        )
        threads.append(thread)
        thread.start()

    # Attendre la fin de tous les threads
    for thread in threads:
        thread.join()

    # 5. Retourner les résultats au format JSON
    return jsonify({
        'statut': 'succès',
        'cible': ip_cible,
        'ports_ouverts': resultats_scan,
        'nombre_ports': len(resultats_scan),
        'duree_scan': f"{datetime.now().strftime('%H:%M:%S')}" # Simple marqueur de temps
    })

# Route d'accueil simple (pas nécessaire si React gère la page d'accueil)
@app.route('/')
def index():
    return "API de scanner de ports fonctionnelle. Veuillez utiliser le frontend React sur le port 3000."

# Exécuter l'application
if __name__ == '__main__':
    # Flask s'exécutera sur http://127.0.0.1:5000/
    app.run(debug=True, port=5000)