"""Regra comum para achar o município de residência de um registro."""

BRASILIA = "5300108"


def municipio_de(codigo: str, uf: str | None, por_seis: dict[str, str]) -> str | None:
    """Município pelos seis primeiros dígitos do código do IBGE.

    O Distrito Federal só tem Brasília: a ficha de morador do DF com código ignorado ou de
    região administrativa conta na cidade também. Nos outros estados, ela fica sem município.
    """
    return por_seis.get(codigo[:6]) or (BRASILIA if uf == "DF" else None)
