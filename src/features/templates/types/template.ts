/**
 * @file template.ts
 * @description Configuración de plantillas visuales y estructurales para historias de usuario.
 */

export type TemplateId = "corporate" | "minimalist" | "technical";

export interface StoryTemplate {
  id: TemplateId;
  name: string;
  description: string;

  // Clases CSS de presentación y personalización visual
  styles: {
    containerClass: string;
    headerClass: string;
    badgeClass: string;
    cardClass: string;
    fontFamily: string;
  };

  // Control de visibilidad de secciones según la plantilla seleccionada
  features: {
    showLogo: boolean;
    showTechnicalNotes: boolean;
    showFormulaCards: boolean;
    accentColor: string;
  };
}
