---
title: Tool reference
tags:
  - ai-mcp
  - reference
---

# Tool reference

**Status:** Available

These are the tools that the Optimize modules give to AI agents, in Canvas or through MCP. To set them up and use them, see [Use the AI assistant in Canvas](canvas-assistant.md) or [Connect an AI program over MCP](connect-over-mcp.md).

There are 30 tools in 6 submodules. Install only the ones for the modules you use: the tools are of no use without them.

- **Type** is *read* when the tool changes nothing. *Write* tools that work on a page change its draft in Canvas, unless the purpose says "takes effect at once". Only `growthbook_toggle_feature` is marked as *destructive*, so an MCP client can ask for confirmation.
- **Target** means the page, content template, page region or page variant that a tool works on. The inputs `target_type` and `target_id` name it. Edit access needs `edit canvas_page` for a page, `administer content templates` for a content template, and `administer page template` for a region or variant.
- **Permission** is checked for the person who uses the agent. In MCP that is the account the server runs as.
- An MCP client sees each name with a prefix, such as `tool_api__context_list`.

The complete input descriptions are in the tools themselves. An agent reads them there.

## canvas_conditional_container_tools

Contexts, Condition Groups and Conditional containers. Installed by the Optimize AI recipe.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `context_list` | Lists the Contexts | Read | `use contexts in conditional containers` or `administer contexts` | `group`, `include_disabled`, `limit`, `offset` | `contexts`, `total`, `has_more` |
| `context_get` | Shows one Context with its conditions | Read | `use contexts in conditional containers` or `administer contexts` | `id` (required) | `id`, `label`, `description`, `group`, `status`, `logic`, `conditions` |
| `context_list_condition_plugins` | Lists the conditions a Context can use, each with a working example | Read | `use contexts in conditional containers` or `administer contexts` | `filter` | `plugins` |
| `context_upsert` | Creates or changes a Context. Refuses conditions that can't work. **Takes effect at once** | Write | `administer contexts` | `id` (required), `label` (required), `description`, `group`, `logic`, `disabled`, `conditions` (required) | `id`, `created`, `notices` |
| `ccc_list_visibility_providers` | Lists what a rule can use, such as Contexts, Mautic segments and feature flags | Read | `use contexts in conditional containers` or `administer contexts`, or the permission of another installed provider | None | `providers`, `operators` |
| `ccc_get_component_content` | Reads the text and images of a component and what is in it | Read | Edit access to the target | `target_type` (required), `target_id` (required), `component_uuid` (required) | `components` |
| `ccc_personalize_component` | Shows another version of a component to one or more audiences. The original becomes the Default | Write | Edit access to the target, and the permission of each provider used in a rule | `target_type` (required), `target_id` (required), `component_uuid` (required), `variants` (required) | `group_uuid`, `group_created`, `variants` |
| `ccc_set_container_rules` | Replaces the rules of a Conditional container | Write | Edit access to the target, and the permission of each provider used in a rule | `target_type` (required), `target_id` (required), `uuid` (required), `rules` (required) | `uuid`, `rules` |
| `ccc_validate_condition_group` | Checks a Condition Group for missing Contexts, variants that can never show, and caching problems | Read | Edit access to the target | `target_type` (required), `target_id` (required), `uuid` (required) | `valid`, `errors`, `warnings` |
| `ccc_find_media` | Searches the media library for an image | Read | `view media` | `keywords` (required), `limit`, `target_type`, `target_id` | `matches`, `pregenerated`, `skipped_widths`, `guidance` |

## visitor_attributes_tools

The settings of Visitor Attributes. Installed by the Optimize AI recipe. The personalization agent uses these tools in Canvas too, with or without Mautic.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `visitor_attributes_get_config` | Shows the consent setting, the allowlists and the site parameters, with problems to fix | Read | `administer visitor attributes` or `administer contexts` or `use contexts in conditional containers` | None | `consent_active`, `consent_mode`, `consent_integration`, `klaro_enabled`, `geoip_enabled`, `utm_allowlists`, `parameters`, `issues` |
| `visitor_attributes_add_allowed_param` | Adds one value to an allowlist. **Takes effect at once** | Write | `administer visitor attributes` | `param_type` (required), `value` (required), `parameter_id` | `param_type`, `value`, `added`, `allowlist` |

## condition_analytics_tools

A/B tests. Installed by the Optimize AI recipe.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ca_estimate_sample_size` | Calculates how many visitors and weeks a test needs | Read | `access condition analytics` or `administer condition analytics` or `use contexts in conditional containers` | `baseline_conversion_rate` (required), `minimum_detectable_effect` (required), `arm_count` (required), `estimated_weekly_visitors` (required), `weights`, `holdout_percent`, `consent_rate_percent`, `is_factorial_mvt` | `required_sample_per_arm`, `suggested_sample_size`, `suggested_min_duration_days`, `required_total_visitors`, `estimated_weekly_conversions`, `estimated_weeks_needed`, `below_mvt_threshold`, `warning` |
| `ca_find_experiment` | Finds the A/B tests on a page | Read | (`access condition analytics` or `administer condition analytics`), and view access to the target | `target_type` (required), `target_id` (required), `component_uuid` | `experiments` |
| `ca_scaffold_experiment` | Sets up an A/B test of a component. The page change is a draft; **the experiment itself is saved at once, as active** | Write | Edit access to the target, and `administer condition analytics` | `target_type` (required), `target_id` (required), `component_uuid`, `experiment_id` (required), `label` (required), `variants` (required), `traffic_allocation`, `sample_size`, `min_duration_days`, `conversion_type`, `local_holdout_percent`, `holdout_variant_behavior`, `start_date`, `end_date`, `end_date_behavior`, `guardrails`, `engine`, `growthbook_feature_id`, `create_growthbook_draft`, `override_guardrail_pause` | `experiment_id`, `group_uuid`, `control_arm`, `variant_uuids`, `copies`, `growthbook` |
| `ca_get_experiment_results` | Shows the results, with warnings about data quality | Read | `access condition analytics` or `administer condition analytics` | `experiment_id` (required), `conversion_entity_type`, `growthbook_experiment_id` | `experiment_id`, `lifecycle_status`, `srm_detected`, `leader_variant_id`, `analysis_unit`, `directional`, `progress`, `exposure_source`, `warnings`, `caveat`, `variants`, `holdout`, `guardrail_audit`, `growthbook_results` |
| `ca_freeze_exposures` | Stops new visitors from joining a test. **Takes effect at once** | Write | `administer condition analytics` | `experiment_id` (required) | `experiment_id`, `previous_lifecycle_status`, `lifecycle_status` |
| `ca_propose_winner` | Checks the results, then drafts the page with the winner in place of the test | Write | `access condition analytics`, and (`use contexts in conditional containers` or `administer condition analytics`) | `experiment_id` (required), `conversion_entity_type`, `override_reason` | `status`, `winner_variant_id`, `drafted_entities`, `diff_summary` |

## condition_analytics_mvt_tools

Multivariate tests. No recipe installs it.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mvt_estimate_power` | Calculates whether the page has enough visitors for a multivariate test | Read | `access condition analytics mvt reports` or `administer condition analytics mvt` | `arm_count` (required), `estimated_weekly_visitors` (required), `baseline_conversion_rate`, `minimum_detectable_effect` | `arm_count`, `estimated_weekly_conversions`, `required_total_visitors`, `estimated_weeks_needed`, `below_threshold`, `warning` |
| `mvt_find_experiment` | Finds the multivariate tests on a page | Read | (`access condition analytics mvt reports` or `administer condition analytics mvt`), and view access to the target | `target_type` (required), `target_id` (required), `component_uuid` | `experiments` |
| `mvt_scaffold_container` | Sets up a multivariate test of a component | Write | Edit access to the target, and `administer condition analytics` | `target_type` (required), `target_id` (required), `component_uuid`, `label`, `execution_mode`, `conversion_goal`, `evaluation_location`, `engine`, `growthbook_feature_key`, `estimated_weekly_visitors`, `baseline_conversion_rate`, `minimum_detectable_effect`, `experiments` (required) | `container_uuid`, `uuids`, `copies`, `power_warning` |
| `mvt_check_readiness` | Shows the results per combination, and whether a winner can be declared | Read | `access condition analytics mvt reports` or `administer condition analytics mvt` | `matrix_id` (required), `is_seasonal_b2c` | `ready`, `observed_arms`, `days_elapsed`, `gates`, `directional`, `leader`, `arms`, `segment_lifts`, `warnings` |

## condition_analytics_growthbook_tools

GrowthBook. All except `growthbook_list_sdk_features` need the GrowthBook REST API key. No recipe installs it.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `growthbook_list_sdk_features` | Lists the features Drupal has in its cache | Read | `access condition analytics` or `use contexts in conditional containers` | `search` | `count`, `features` |
| `growthbook_get_feature` | Shows one feature, from GrowthBook | Read | `access condition analytics` | `feature_id` (required) | `status`, `code`, `feature` |
| `growthbook_list_experiments` | Lists the experiments in GrowthBook | Read | `access condition analytics` | `limit`, `offset` | `status`, `code`, `experiments` |
| `growthbook_get_experiment_results` | Shows the results GrowthBook calculated | Read | `access condition analytics` | `experiment_id` (required) | `status`, `code`, `results` |
| `growthbook_create_experiment_draft` | Creates a draft experiment in GrowthBook | Write | `administer condition analytics` | `tracking_key` (required), `name` (required), `hypothesis`, `variations`, `extra_payload` | `status`, `code`, `confirmation_url`, `gates`, `experiment` |
| `growthbook_toggle_feature` | Turns a feature on or off. **Takes effect at once**, unless GrowthBook asks for an approval | Write, destructive | `administer condition analytics` | `feature_id` (required), `enabled` (required), `environment`, `reason` | `status`, `code`, `confirmation_url`, `gates` |

## visitor_attributes_mautic_tools

The connection to Mautic. Installed by the Optimize Mautic recipe.

| Tool | Purpose | Type | Permission | Inputs | Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mautic_check_connection` | Checks the credentials, webhook, consent settings and connection. Shows no secrets or contacts | Read | `administer visitor attributes` or `administer mautic audiences` or `administer advanced mautic integration` or `administer contexts` or `use contexts in conditional containers` | None | `healthy`, `credentials_configured`, `webhook_secret_configured`, `consent_parity_ok`, `va_consent_mode`, `mautic_consent_callback_configured`, `circuit_breaker_open`, `circuit_breaker_failures`, `circuit_breaker_last_reason`, `api_reachable`, `api_status`, `issues` |
| `mautic_list_segments` | Lists the known segments and tags. For each, `reference` is the audience to use in a rule. It is empty until you [define an audience](../site-building/visitor-attributes-and-mautic.md#mautic) for that segment or tag | Read | `administer visitor attributes` or `administer mautic audiences` or `administer contexts` or `use contexts in conditional containers` | `kind`, `search`, `page`, `limit` | `items`, `total`, `page`, `limit`, `total_pages`, `has_more`, `segments_available`, `tags_available` |
