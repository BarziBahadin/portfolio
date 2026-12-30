te = TransactionEncoder()
te_ary = te.fit(transactions).transform(transactions)
df_encoded = pd.DataFrame(te_ary, columns=te.columns_).astype(bool)

frequent_itemsets = apriori(df_encoded, min_support=min_support / 100, use_colnames=True)

if frequent_itemsets.empty:
    return None, None, "No frequent itemsets found. Try lowering minimum support."

rules = association_rules(frequent_itemsets, metric="confidence", min_threshold=min_confidence / 100)

