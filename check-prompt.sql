SELECT id, name, module_id, LEFT(prompt_text, 100) as prompt_preview FROM prompt_templates WHERE module_id = '01000000-0000-0000-0000-000000000002' AND is_active = true;
