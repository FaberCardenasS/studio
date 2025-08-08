
/**
 * Importa los módulos necesarios.
 */
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Inicializa el SDK de Admin para que la función pueda realizar acciones
// privilegiadas.
admin.initializeApp();

/**
 * Cloud Function que se activa cuando un documento es eliminado
 * de la colección 'users' en Firestore.
 */
exports.onUserDeleted = functions.firestore
  .document("users/{userId}")
  .onDelete(async (snap, context) => {
    // Obtiene el ID del usuario del documento que fue eliminado.
    const userId = context.params.userId;
    functions.logger.log(`Borrando usuario de Auth con ID: ${userId}`);

    try {
      // Usa el SDK de Admin para eliminar al usuario de Firebase Authentication.
      await admin.auth().deleteUser(userId);
      functions.logger.log(
        `Usuario ${userId} eliminado de Auth exitosamente.`
      );
      return null;
    } catch (error) {
      functions.logger.error(
        `Error al eliminar usuario ${userId} de Auth:`,
        error
      );
      return null;
    }
  });
