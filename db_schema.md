| table_name  | column_name      | data_type                | is_nullable |
| ----------- | ---------------- | ------------------------ | ----------- |
| categories  | id               | uuid                     | NO          |
| categories  | name             | text                     | NO          |
| categories  | name_ar          | text                     | YES         |
| categories  | slug             | text                     | NO          |
| categories  | description      | text                     | YES         |
| categories  | image_url        | text                     | YES         |
| categories  | created_at       | timestamp with time zone | YES         |
| categories  | name_fr          | text                     | YES         |
| categories  | description_fr   | text                     | YES         |
| contacts    | id               | uuid                     | NO          |
| contacts    | name             | text                     | NO          |
| contacts    | email            | text                     | NO          |
| contacts    | phone            | text                     | YES         |
| contacts    | message          | text                     | NO          |
| contacts    | status           | text                     | NO          |
| contacts    | created_at       | timestamp with time zone | YES         |
| order_items | id               | uuid                     | NO          |
| order_items | order_id         | uuid                     | NO          |
| order_items | product_id       | uuid                     | YES         |
| order_items | quantity         | integer                  | NO          |
| order_items | price            | numeric                  | NO          |
| order_items | product_name     | text                     | NO          |
| order_items | product_image    | text                     | YES         |
| orders      | id               | uuid                     | NO          |
| orders      | user_id          | uuid                     | YES         |
| orders      | status           | text                     | NO          |
| orders      | total            | numeric                  | NO          |
| orders      | customer_name    | text                     | NO          |
| orders      | customer_phone   | text                     | NO          |
| orders      | customer_address | text                     | NO          |
| orders      | customer_wilaya  | text                     | NO          |
| orders      | notes            | text                     | YES         |
| orders      | created_at       | timestamp with time zone | YES         |
| orders      | updated_at       | timestamp with time zone | YES         |
| products    | id               | uuid                     | NO          |
| products    | name             | text                     | NO          |
| products    | description      | text                     | YES         |
| products    | price            | numeric                  | NO          |
| products    | original_price   | numeric                  | YES         |
| products    | category_id      | uuid                     | YES         |
| products    | images           | ARRAY                    | YES         |
| products    | stock            | integer                  | NO          |
| products    | featured         | boolean                  | YES         |
| products    | is_new           | boolean                  | YES         |
| products    | is_on_sale       | boolean                  | YES         |
| products    | sku              | text                     | YES         |
| products    | brand            | text                     | YES         |
| products    | tags             | ARRAY                    | YES         |
| products    | created_at       | timestamp with time zone | YES         |
| products    | updated_at       | timestamp with time zone | YES         |
| products    | name_fr          | text                     | YES         |
| products    | description_fr   | text                     | YES         |
| profiles    | id               | uuid                     | NO          |
| profiles    | email            | text                     | NO          |
| profiles    | full_name        | text                     | YES         |
| profiles    | phone            | text                     | YES         |
| profiles    | address          | text                     | YES         |
| profiles    | wilaya           | text                     | YES         |
| profiles    | role             | text                     | NO          |
| profiles    | created_at       | timestamp with time zone | YES         |
| profiles    | updated_at       | timestamp with time zone | YES         |







| table_name  | constraint_type | column_name |
| ----------- | --------------- | ----------- |
| profiles    | PRIMARY KEY     | id          |
| profiles    | FOREIGN KEY     | id          |
| categories  | PRIMARY KEY     | id          |
| categories  | UNIQUE          | slug        |
| products    | PRIMARY KEY     | id          |
| products    | FOREIGN KEY     | category_id |
| orders      | PRIMARY KEY     | id          |
| orders      | FOREIGN KEY     | user_id     |
| order_items | PRIMARY KEY     | id          |
| order_items | FOREIGN KEY     | order_id    |
| order_items | FOREIGN KEY     | product_id  |
| contacts    | PRIMARY KEY     | id          |



| schemaname | tablename   | policyname              | permissive | roles    | cmd    | qual                                                                                                                                             | with_check                                                |
| ---------- | ----------- | ----------------------- | ---------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| public     | profiles    | profiles_select_own     | PERMISSIVE | {public} | SELECT | (auth.uid() = id)                                                                                                                                | null                                                      |
| public     | profiles    | profiles_update_own     | PERMISSIVE | {public} | UPDATE | (auth.uid() = id)                                                                                                                                | null                                                      |
| public     | profiles    | profiles_insert_own     | PERMISSIVE | {public} | INSERT | null                                                                                                                                             | (auth.uid() = id)                                         |
| public     | profiles    | admin_all_profiles      | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | categories  | categories_public_read  | PERMISSIVE | {public} | SELECT | true                                                                                                                                             | null                                                      |
| public     | categories  | categories_admin_write  | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | products    | products_public_read    | PERMISSIVE | {public} | SELECT | true                                                                                                                                             | null                                                      |
| public     | products    | products_admin_write    | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | orders      | orders_select_own       | PERMISSIVE | {public} | SELECT | ((auth.uid() = user_id) OR (user_id IS NULL))                                                                                                    | null                                                      |
| public     | orders      | orders_admin_all        | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | order_items | order_items_insert_anon | PERMISSIVE | {public} | INSERT | null                                                                                                                                             | true                                                      |
| public     | order_items | order_items_select_own  | PERMISSIVE | {public} | SELECT | (EXISTS ( SELECT 1
   FROM orders
  WHERE ((orders.id = order_items.order_id) AND ((orders.user_id = auth.uid()) OR (orders.user_id IS NULL))))) | null                                                      |
| public     | order_items | order_items_admin_all   | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | contacts    | contacts_insert_all     | PERMISSIVE | {public} | INSERT | null                                                                                                                                             | true                                                      |
| public     | contacts    | contacts_admin_all      | PERMISSIVE | {public} | ALL    | is_admin()                                                                                                                                       | null                                                      |
| public     | orders      | orders_insert_anon      | PERMISSIVE | {public} | INSERT | null                                                                                                                                             | true                                                      |
| public     | orders      | orders_update_own       | PERMISSIVE | {public} | UPDATE | (auth.uid() = user_id)                                                                                                                           | ((auth.uid() = user_id) AND (status = 'cancelled'::text)) |



| relname                  | relrowsecurity |
| ------------------------ | -------------- |
| saml_relay_states        | true           |
| pg_statistic             | false          |
| pg_type                  | false          |
| sso_domains              | true           |
| saml_providers           | true           |
| pg_foreign_table         | false          |
| pg_authid                | false          |
| instances                | true           |
| pg_statistic_ext_data    | false          |
| audit_log_entries        | true           |
| mfa_amr_claims           | true           |
| pg_user_mapping          | false          |
| pg_subscription          | false          |
| pg_attribute             | false          |
| pg_proc                  | false          |
| pg_class                 | false          |
| pg_attrdef               | false          |
| pg_constraint            | false          |
| pg_inherits              | false          |
| pg_index                 | false          |
| pg_operator              | false          |
| pg_opfamily              | false          |
| pg_opclass               | false          |
| pg_am                    | false          |
| pg_amop                  | false          |
| pg_amproc                | false          |
| pg_language              | false          |
| pg_largeobject_metadata  | false          |
| pg_aggregate             | false          |
| pg_statistic_ext         | false          |
| pg_rewrite               | false          |
| pg_trigger               | false          |
| pg_event_trigger         | false          |
| pg_description           | false          |
| pg_cast                  | false          |
| pg_enum                  | false          |
| pg_namespace             | false          |
| pg_conversion            | false          |
| pg_depend                | false          |
| pg_database              | false          |
| pg_db_role_setting       | false          |
| pg_tablespace            | false          |
| pg_auth_members          | false          |
| pg_shdepend              | false          |
| pg_shdescription         | false          |
| pg_ts_config             | false          |
| pg_ts_config_map         | false          |
| pg_ts_dict               | false          |
| pg_ts_parser             | false          |
| pg_ts_template           | false          |
| pg_extension             | false          |
| pg_foreign_data_wrapper  | false          |
| pg_foreign_server        | false          |
| pg_policy                | false          |
| pg_replication_origin    | false          |
| pg_default_acl           | false          |
| pg_init_privs            | false          |
| pg_seclabel              | false          |
| pg_shseclabel            | false          |
| pg_collation             | false          |
| pg_parameter_acl         | false          |
| pg_partitioned_table     | false          |
| pg_range                 | false          |
| pg_transform             | false          |
| pg_sequence              | false          |
| pg_publication           | false          |
| pg_publication_namespace | false          |
| pg_publication_rel       | false          |
| pg_subscription_rel      | false          |
| pg_largeobject           | false          |
| sql_parts                | false          |
| sql_features             | false          |
| sql_implementation_info  | false          |
| sql_sizing               | false          |
| secrets                  | false          |
| mfa_factors              | true           |
| schema_migrations        | true           |
| users                    | true           |
| refresh_tokens           | true           |
| identities               | true           |
| one_time_tokens          | true           |
| sessions                 | true           |
| flow_state               | true           |
| mfa_challenges           | true           |
| sso_providers            | true           |
| oauth_authorizations     | false          |
| oauth_consents           | false          |
| oauth_client_states      | false          |
| oauth_clients            | false          |
| custom_oauth_providers   | false          |
| webauthn_credentials     | false          |
| webauthn_challenges      | false          |
| schema_migrations        | false          |
| profiles                 | true           |
| migrations               | true           |
| categories               | true           |
| products                 | true           |
| orders                   | true           |
| buckets                  | true           |
| objects                  | true           |