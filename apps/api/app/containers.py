from app.models import Container, ContainerType

# Internal dimensions (cm). See specs/001-container-calculator.md §5.3.
CONTAINER_PRESETS: dict[ContainerType, Container] = {
    "20ft_standard": Container(l=589, w=234, h=239),
    "40ft_standard": Container(l=1203, w=234, h=239),
    "40ft_hc": Container(l=1203, w=234, h=269),
    "40ft_reefer": Container(l=1157, w=228, h=222),
    "40ft_open_top": Container(l=1203, w=234, h=229),
}
