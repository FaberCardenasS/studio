
/**
 * Importa los módulos necesarios.
 */
import { onDocumentDeleted } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

// Inicializa el SDK de Admin para que la función pueda realizar acciones
// privilegiadas.
admin.initializeApp();

/**
 * Cloud Function (V2) que se activa cuando un documento es eliminado
 * de la colección 'users' en Firestore.
 */
exports.onUserDeleted = onDocumentDeleted("users/{userId}", async (event) => {
    // Obtiene el ID del usuario del documento que fue eliminado.
    const userId = event.params.userId;
    logger.log(`Iniciando borrado de Auth para el usuario: ${userId}`);

    try {
      // Usa el SDK de Admin para eliminar al usuario de Auth.
      await admin.auth().deleteUser(userId);
      logger.log(
        `Usuario ${userId} eliminado de Auth exitosamente.`
      );
      return null;
    } catch (error) {
      logger.error(
        `Error al eliminar usuario ${userId} de Auth:`,
        error
      );
      return null;
    }
  });
